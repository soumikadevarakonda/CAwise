from conftest import client_payload


def test_create_get_update_delete_client(client):
    created = client.post("/api/clients", json=client_payload())
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["id"] > 0
    assert body["pan_number"] == "BQKPS4821L"  # normalised to upper case
    assert body["phone"] == "9822041536"  # normalised to 10 digits
    assert body["status"] == "ACTIVE"
    assert body["created_at"].endswith("+05:30")
    cid = body["id"]

    fetched = client.get(f"/api/clients/{cid}")
    assert fetched.status_code == 200
    assert fetched.json()["client_name"] == "Sharma Traders"

    updated = client.put(f"/api/clients/{cid}", json=client_payload(client_name="Sharma Traders & Co.", status="INACTIVE"))
    assert updated.status_code == 200, updated.text
    assert updated.json()["client_name"] == "Sharma Traders & Co."
    assert updated.json()["status"] == "INACTIVE"

    assert client.delete(f"/api/clients/{cid}").status_code == 204
    gone = client.get(f"/api/clients/{cid}")
    assert gone.status_code == 404
    assert gone.json()["error"]["code"] == "NOT_FOUND"


def test_list_clients_with_search_and_filters(client):
    client.post("/api/clients", json=client_payload())
    client.post(
        "/api/clients",
        json=client_payload(client_name="Deccan Agro Foods Pvt Ltd", client_type="COMPANY", pan_number="AAFCD7732M", gstin="27AAFCD7732M1Z3", status="INACTIVE"),
    )
    all_ = client.get("/api/clients").json()
    assert all_["total"] == 2 and all_["page"] == 1 and len(all_["items"]) == 2

    assert client.get("/api/clients", params={"search": "deccan"}).json()["total"] == 1
    assert client.get("/api/clients", params={"search": "BQKPS"}).json()["total"] == 1
    assert client.get("/api/clients", params={"status": "INACTIVE"}).json()["items"][0]["client_type"] == "COMPANY"
    assert client.get("/api/clients", params={"client_type": "LLP"}).json()["total"] == 0


def test_duplicate_pan_is_rejected(client):
    assert client.post("/api/clients", json=client_payload()).status_code == 201
    dup = client.post("/api/clients", json=client_payload(client_name="Another Name", gstin=None))
    assert dup.status_code == 409
    err = dup.json()["error"]
    assert err["code"] == "CONFLICT"
    assert err["details"][0]["field"] == "pan_number"


def test_update_to_existing_pan_is_rejected(client):
    first = client.post("/api/clients", json=client_payload()).json()
    second = client.post("/api/clients", json=client_payload(client_name="Kulkarni & Sons", pan_number="AAKFK2210P", gstin=None)).json()
    res = client.put(f"/api/clients/{second['id']}", json=client_payload(client_name="Kulkarni & Sons", pan_number=first["pan_number"], gstin=None))
    assert res.status_code == 409


def test_invalid_client_data_returns_field_errors(client):
    res = client.post(
        "/api/clients",
        json=client_payload(pan_number="ABC123", email="not-an-email", phone="12345", client_type="TRUST"),
    )
    assert res.status_code == 422
    body = res.json()["error"]
    assert body["code"] == "VALIDATION_ERROR"
    fields = {d["field"] for d in body["details"]}
    assert {"pan_number", "email", "phone", "client_type"} <= fields


def test_gstin_must_contain_pan(client):
    res = client.post("/api/clients", json=client_payload(gstin="27AAFCD7732M1Z3"))
    assert res.status_code == 422
    assert "GSTIN must contain" in res.json()["error"]["details"][0]["message"]


def test_missing_client_returns_404(client):
    assert client.get("/api/clients/999999").status_code == 404
    assert client.put("/api/clients/999999", json=client_payload()).status_code == 404
    assert client.delete("/api/clients/999999").status_code == 404
