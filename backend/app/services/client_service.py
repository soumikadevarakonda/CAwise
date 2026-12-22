"""Business rules for clients: uniqueness of PAN/GSTIN and not-found handling."""
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.client import Client, ClientStatus, ClientType
from app.repositories.client_repository import ClientRepository
from app.schemas.client import ClientCreate, ClientUpdate


class ClientService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ClientRepository(db)

    def list_clients(self, *, search, status: ClientStatus | None, client_type: ClientType | None, page: int, size: int):
        return self.repo.list(search=search, status=status, client_type=client_type, offset=(page - 1) * size, limit=size)

    def get_client(self, client_id: int) -> Client:
        client = self.repo.get(client_id)
        if client is None:
            raise NotFoundError(f"Client {client_id} was not found")
        return client

    def create_client(self, data: ClientCreate) -> Client:
        self._ensure_unique(data.pan_number, data.gstin)
        client = self.repo.add(Client(**data.model_dump()))
        self.db.commit()
        return client

    def update_client(self, client_id: int, data: ClientUpdate) -> Client:
        client = self.get_client(client_id)
        self._ensure_unique(data.pan_number, data.gstin, exclude_id=client_id)
        for field, value in data.model_dump().items():
            setattr(client, field, value)
        self.db.commit()
        self.db.refresh(client)
        return client

    def delete_client(self, client_id: int) -> None:
        client = self.get_client(client_id)
        self.repo.delete(client)  # linked tasks are kept and unlinked (ON DELETE SET NULL)
        self.db.commit()

    # Read methods used by other modules (they never touch ClientRepository directly).
    def exists(self, client_id: int) -> bool:
        return self.repo.get(client_id) is not None

    def status_counts(self) -> dict[ClientStatus, int]:
        return self.repo.count_by_status()

    def _ensure_unique(self, pan: str, gstin: str | None, exclude_id: int | None = None) -> None:
        existing = self.repo.get_by_pan(pan)
        if existing and existing.id != exclude_id:
            raise ConflictError(
                f"A client with PAN {pan} already exists",
                [{"field": "pan_number", "message": f"Already used by client {existing.id} ({existing.client_name})"}],
            )
        if gstin:
            existing = self.repo.get_by_gstin(gstin)
            if existing and existing.id != exclude_id:
                raise ConflictError(
                    f"A client with GSTIN {gstin} already exists",
                    [{"field": "gstin", "message": f"Already used by client {existing.id} ({existing.client_name})"}],
                )
