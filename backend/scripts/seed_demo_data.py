"""Insert fictional demo clients and tasks.  Run from backend/:  python -m scripts.seed_demo_data

Safe to run repeatedly: clients are matched by PAN and tasks by (title, client), so nothing is duplicated.
All names, PANs, GSTINs, e-mails and phone numbers are fictional and only follow the official formats.
"""
from datetime import timedelta

from sqlalchemy import select

from app.core.config import today_local
from app.core.database import SessionLocal
from app.models import Client, ClientStatus, ClientType, Task, TaskPriority, TaskStatus

CLIENTS = [
    # name, type, email, phone, PAN, GSTIN, address, status
    ("Sharma Traders", ClientType.INDIVIDUAL, "accounts@sharmatraders.example", "9822041536", "BQKPS4821L", "27BQKPS4821L1ZK", "Shop 14, Market Yard, Pune, Maharashtra 411037", ClientStatus.ACTIVE),
    ("Deccan Agro Foods Pvt Ltd", ClientType.COMPANY, "finance@deccanagro.example", "9890012874", "AAFCD7732M", "27AAFCD7732M1Z3", "Plot 22, MIDC Bhosari, Pune, Maharashtra 411026", ClientStatus.ACTIVE),
    ("Kulkarni & Sons", ClientType.PARTNERSHIP, "office@kulkarnisons.example", "9765320418", "AAKFK2210P", "27AAKFK2210P1ZB", "College Road, Nashik, Maharashtra 422005", ClientStatus.ACTIVE),
    ("Nexora Software Solutions LLP", ClientType.LLP, "admin@nexora.example", "8805477120", "AAVFN6612C", "29AAVFN6612C1ZH", "4th Floor, Koramangala, Bengaluru, Karnataka 560034", ClientStatus.ACTIVE),
    ("Dr. Kavita Deshpande", ClientType.INDIVIDUAL, "kavita.d@clinicmail.example", "9011035642", "AJTPD5521Q", None, "Prabhat Road, Pune, Maharashtra 411004", ClientStatus.ACTIVE),
    ("Malabar Spices Exports Pvt Ltd", ClientType.COMPANY, "accounts@malabarspices.example", "7020988413", "AAGCM8810F", "32AAGCM8810F1ZR", "Willingdon Island, Kochi, Kerala 682003", ClientStatus.ACTIVE),
    ("Patil Construction Co.", ClientType.PARTNERSHIP, "patilconstruction@mail.example", "8237051209", "AARFP4418N", "27AARFP4418N1ZD", "Rajarampuri, Kolhapur, Maharashtra 416008", ClientStatus.ACTIVE),
    ("GreenLeaf Organics LLP", ClientType.LLP, "hello@greenleaf.example", "9822100456", "AAPFG1290K", "23AAPFG1290K1ZT", "Vijay Nagar, Indore, Madhya Pradesh 452010", ClientStatus.ACTIVE),
    ("Vertex Logistics Pvt Ltd", ClientType.COMPANY, "ops@vertexlogistics.example", "9930214587", "AAHCV9043J", "27AAHCV9043J1ZN", "Sector 19, Vashi, Navi Mumbai, Maharashtra 400703", ClientStatus.INACTIVE),
    ("Neha Gupta", ClientType.INDIVIDUAL, "neha.gupta@mail.example", "9819045632", "CKLPG4410H", None, "Andheri East, Mumbai, Maharashtra 400069", ClientStatus.INACTIVE),
]

# title, client PAN (or None), due in N days from today, priority, status, description
TASKS = [
    ("GSTR-3B filing · previous month", "BQKPS4821L", -6, TaskPriority.HIGH, TaskStatus.IN_PROGRESS, "Reconcile ITC with GSTR-2B before filing."),
    ("Reply to GST notice ASMT-10", "AARFP4418N", -1, TaskPriority.HIGH, TaskStatus.TODO, "Prepare reconciliation of turnover differences."),
    ("MGT-7 annual return · FY 2025-26", "AAFCD7732M", 3, TaskPriority.HIGH, TaskStatus.IN_PROGRESS, None),
    ("MGT-7 annual return · FY 2025-26", "AAGCM8810F", 3, TaskPriority.HIGH, TaskStatus.TODO, None),
    ("Collect bank statements for audit", "AAKFK2210P", 5, TaskPriority.MEDIUM, TaskStatus.TODO, "April–October statements for all current accounts."),
    ("GSTR-1 filing · current month", "AAVFN6612C", 15, TaskPriority.MEDIUM, TaskStatus.TODO, None),
    ("Advance tax Q3 computation", "AJTPD5521Q", 19, TaskPriority.MEDIUM, TaskStatus.TODO, None),
    ("GSTR-9 annual return · FY 2025-26", "AAPFG1290K", 35, TaskPriority.LOW, TaskStatus.TODO, None),
    ("TDS return 26Q · Q2", "AAFCD7732M", -20, TaskPriority.MEDIUM, TaskStatus.COMPLETED, "Filed; acknowledgement saved."),
    ("ITR filing · AY 2026-27", "AJTPD5521Q", -40, TaskPriority.HIGH, TaskStatus.COMPLETED, None),
    ("Update firm compliance calendar", None, 7, TaskPriority.LOW, TaskStatus.TODO, "Internal task, not linked to a client."),
]


def seed() -> None:
    today = today_local()
    created_clients = created_tasks = 0
    with SessionLocal() as db:
        by_pan: dict[str, Client] = {}
        for name, ctype, email, phone, pan, gstin, address, status in CLIENTS:
            client = db.scalar(select(Client).where(Client.pan_number == pan))
            if client is None:
                client = Client(client_name=name, client_type=ctype, email=email, phone=phone, pan_number=pan, gstin=gstin, address=address, status=status)
                db.add(client)
                created_clients += 1
            by_pan[pan] = client
        db.flush()

        for title, pan, days, priority, status, description in TASKS:
            client_id = by_pan[pan].id if pan else None
            same_client = Task.client_id.is_(None) if client_id is None else Task.client_id == client_id
            exists = db.scalar(select(Task.id).where(Task.title == title, same_client))
            if exists:
                continue
            db.add(Task(title=title, description=description, client_id=client_id, due_date=today + timedelta(days=days), priority=priority, status=status))
            created_tasks += 1
        db.commit()
    print(f"Seed complete: {created_clients} clients and {created_tasks} tasks added "
          f"({len(CLIENTS) - created_clients} clients and {len(TASKS) - created_tasks} tasks already existed).")


if __name__ == "__main__":
    seed()
