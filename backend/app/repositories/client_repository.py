"""Data access for clients. Only SQL lives here — no business rules."""
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.client import Client, ClientStatus, ClientType


class ClientRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, client_id: int) -> Client | None:
        return self.db.get(Client, client_id)

    def get_by_pan(self, pan: str) -> Client | None:
        return self.db.scalar(select(Client).where(Client.pan_number == pan))

    def get_by_gstin(self, gstin: str) -> Client | None:
        return self.db.scalar(select(Client).where(Client.gstin == gstin))

    def list(
        self,
        *,
        search: str | None,
        status: ClientStatus | None,
        client_type: ClientType | None,
        offset: int,
        limit: int,
    ) -> tuple[list[Client], int]:
        stmt = select(Client)
        if search:
            like = f"%{search.strip()}%"
            stmt = stmt.where(
                or_(Client.client_name.ilike(like), Client.pan_number.ilike(like), Client.gstin.ilike(like), Client.email.ilike(like))
            )
        if status:
            stmt = stmt.where(Client.status == status)
        if client_type:
            stmt = stmt.where(Client.client_type == client_type)
        total = self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
        rows = self.db.scalars(stmt.order_by(Client.client_name, Client.id).offset(offset).limit(limit)).all()
        return list(rows), total

    def add(self, client: Client) -> Client:
        self.db.add(client)
        self.db.flush()
        return client

    def delete(self, client: Client) -> None:
        self.db.delete(client)

    def count_by_status(self) -> dict[ClientStatus, int]:
        rows = self.db.execute(select(Client.status, func.count()).group_by(Client.status)).all()
        return {status: count for status, count in rows}
