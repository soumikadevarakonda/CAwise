import re

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.models.client import ClientStatus, ClientType
from app.schemas.common import LocalDateTime

PAN_RE = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")
GSTIN_RE = re.compile(r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
MOBILE_RE = re.compile(r"^[6-9][0-9]{9}$")


def normalise_phone(value: str) -> str:
    """Accepts '98220 41536', '+91-9822041536' or '09822041536'; stores the 10-digit mobile number."""
    digits = re.sub(r"\D", "", value)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not MOBILE_RE.match(digits):
        raise ValueError("Enter a valid 10-digit Indian mobile number")
    return digits


class ClientBase(BaseModel):
    client_name: str = Field(min_length=2, max_length=200, examples=["Sharma Traders"])
    client_type: ClientType
    email: EmailStr = Field(examples=["accounts@sharmatraders.in"])
    phone: str = Field(examples=["9822041536"])
    pan_number: str = Field(examples=["BQKPS4821L"], description="10-character PAN, e.g. AABCS1234K")
    gstin: str | None = Field(default=None, examples=["27BQKPS4821L1ZK"], description="Optional; must contain the PAN")
    address: str = Field(min_length=5, max_length=500, examples=["Shop 14, Market Yard, Pune 411037"])
    status: ClientStatus = ClientStatus.ACTIVE

    @field_validator("client_name", "address")
    @classmethod
    def strip_text(cls, v: str) -> str:
        return v.strip()

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return normalise_phone(v)

    @field_validator("pan_number")
    @classmethod
    def check_pan(cls, v: str) -> str:
        v = v.strip().upper()
        if not PAN_RE.match(v):
            raise ValueError("Invalid PAN format (expected 5 letters, 4 digits, 1 letter, e.g. AABCS1234K)")
        return v

    @field_validator("gstin")
    @classmethod
    def check_gstin(cls, v: str | None) -> str | None:
        if v is None or not v.strip():
            return None
        v = v.strip().upper()
        if not GSTIN_RE.match(v):
            raise ValueError("Invalid GSTIN format (15 characters, e.g. 27AABCS1234K1Z5)")
        return v

    @model_validator(mode="after")
    def gstin_contains_pan(self):
        if self.gstin and self.gstin[2:12] != self.pan_number:
            raise ValueError("GSTIN must contain the client's PAN (characters 3–12)")
        return self


class ClientCreate(ClientBase):
    pass


class ClientUpdate(ClientBase):
    """PUT replaces the whole record, so the same fields as create are required."""


class ClientRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    client_name: str
    client_type: ClientType
    email: str
    phone: str
    pan_number: str
    gstin: str | None
    address: str
    status: ClientStatus
    created_at: LocalDateTime
    updated_at: LocalDateTime
