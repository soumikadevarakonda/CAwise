import enum

from sqlalchemy import Enum, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, TimestampMixin


class ClientType(str, enum.Enum):
    INDIVIDUAL = "INDIVIDUAL"
    COMPANY = "COMPANY"
    PARTNERSHIP = "PARTNERSHIP"
    LLP = "LLP"


class ClientStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"


def _enum(e: type[enum.Enum], name: str) -> Enum:
    # Stored as VARCHAR (not a MySQL ENUM) so adding values later needs no table rebuild.
    return Enum(e, name=name, native_enum=False, length=20, validate_strings=True)


class Client(TimestampMixin, Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    client_name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    client_type: Mapped[ClientType] = mapped_column(_enum(ClientType, "client_type"), nullable=False)
    email: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str] = mapped_column(String(15), nullable=False)
    pan_number: Mapped[str] = mapped_column(String(10), nullable=False, unique=True)
    gstin: Mapped[str | None] = mapped_column(String(15), nullable=True, unique=True)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[ClientStatus] = mapped_column(
        _enum(ClientStatus, "client_status"), nullable=False, default=ClientStatus.ACTIVE, index=True
    )

    tasks: Mapped[list["Task"]] = relationship(back_populates="client", passive_deletes=True)  # noqa: F821
