from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.client import ClientStatus, ClientType
from app.schemas.client import ClientCreate, ClientRead, ClientUpdate
from app.schemas.common import Page
from app.services.client_service import ClientService

router = APIRouter(prefix="/api/clients", tags=["Clients"])

ERRORS = {404: {"description": "Client not found"}, 409: {"description": "Duplicate PAN or GSTIN"}, 422: {"description": "Validation error"}}


def service(db: Session = Depends(get_db)) -> ClientService:
    return ClientService(db)


@router.get("", response_model=Page[ClientRead], summary="List clients")
def list_clients(
    search: str | None = Query(None, description="Matches name, PAN, GSTIN or email"),
    status_: ClientStatus | None = Query(None, alias="status"),
    client_type: ClientType | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    svc: ClientService = Depends(service),
):
    items, total = svc.list_clients(search=search, status=status_, client_type=client_type, page=page, size=size)
    return Page[ClientRead](items=[ClientRead.model_validate(c) for c in items], total=total, page=page, size=size)


@router.get("/{client_id}", response_model=ClientRead, responses=ERRORS, summary="Get a client")
def get_client(client_id: int, svc: ClientService = Depends(service)):
    return svc.get_client(client_id)


@router.post("", response_model=ClientRead, status_code=status.HTTP_201_CREATED, responses=ERRORS, summary="Create a client")
def create_client(payload: ClientCreate, svc: ClientService = Depends(service)):
    return svc.create_client(payload)


@router.put("/{client_id}", response_model=ClientRead, responses=ERRORS, summary="Replace a client")
def update_client(client_id: int, payload: ClientUpdate, svc: ClientService = Depends(service)):
    return svc.update_client(client_id, payload)


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT, responses=ERRORS, summary="Delete a client")
def delete_client(client_id: int, svc: ClientService = Depends(service)):
    svc.delete_client(client_id)
