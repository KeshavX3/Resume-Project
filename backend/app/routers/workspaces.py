import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Workspace, WorkspaceMember, WorkspaceRole, ActivityLog, Notification, NotificationType
from app.schemas.schemas import (
    WorkspaceCreate, WorkspaceUpdate, WorkspaceOut,
    WorkspaceMemberOut, AddWorkspaceMember, UpdateWorkspaceMemberRole
)
from app.auth.dependencies import get_current_user, check_workspace_permission

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[\s_-]+', '-', text)

@router.get("", response_model=List[WorkspaceOut])
def get_user_workspaces(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    memberships = db.query(WorkspaceMember).filter(WorkspaceMember.user_id == current_user.id).all()
    workspace_ids = [m.workspace_id for m in memberships]
    
    workspaces = db.query(Workspace).filter(Workspace.id.in_(workspace_ids)).all()
    
    res = []
    for ws in workspaces:
        ws_out = WorkspaceOut.model_validate(ws)
        ws_out.member_count = db.query(WorkspaceMember).filter(WorkspaceMember.workspace_id == ws.id).count()
        res.append(ws_out)
    return res

@router.post("", response_model=WorkspaceOut, status_code=status.HTTP_201_CREATED)
def create_workspace(
    ws_in: WorkspaceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    base_slug = slugify(ws_in.name)
    slug = f"{base_slug}-{current_user.id}"
    
    # Ensure unique slug
    existing = db.query(Workspace).filter(Workspace.slug == slug).first()
    if existing:
        import uuid
        slug = f"{base_slug}-{uuid.uuid4().hex[:6]}"

    ws = Workspace(
        name=ws_in.name,
        slug=slug,
        description=ws_in.description,
        owner_id=current_user.id
    )
    db.add(ws)
    db.commit()
    db.refresh(ws)

    # Add owner member
    member = WorkspaceMember(
        workspace_id=ws.id,
        user_id=current_user.id,
        role=WorkspaceRole.OWNER.value
    )
    db.add(member)

    # Log activity
    act = ActivityLog(
        workspace_id=ws.id,
        user_id=current_user.id,
        action="created workspace",
        entity_type="workspace",
        entity_id=ws.id,
        details=f"Created workspace '{ws.name}'"
    )
    db.add(act)
    db.commit()

    ws_out = WorkspaceOut.model_validate(ws)
    ws_out.member_count = 1
    return ws_out

@router.get("/{id}", response_model=WorkspaceOut)
def get_workspace_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db)
    ws = db.query(Workspace).filter(Workspace.id == id).first()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    ws_out = WorkspaceOut.model_validate(ws)
    ws_out.member_count = db.query(WorkspaceMember).filter(WorkspaceMember.workspace_id == ws.id).count()
    return ws_out

@router.put("/{id}", response_model=WorkspaceOut)
def update_workspace(
    id: int,
    ws_in: WorkspaceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db, required_roles=[WorkspaceRole.OWNER.value, WorkspaceRole.ADMIN.value])
    ws = db.query(Workspace).filter(Workspace.id == id).first()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")

    if ws_in.name:
        ws.name = ws_in.name
    if ws_in.description is not None:
        ws.description = ws_in.description

    db.commit()
    db.refresh(ws)

    ws_out = WorkspaceOut.model_validate(ws)
    ws_out.member_count = db.query(WorkspaceMember).filter(WorkspaceMember.workspace_id == ws.id).count()
    return ws_out

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workspace(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ws = db.query(Workspace).filter(Workspace.id == id).first()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
        
    if ws.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only workspace owner can delete workspace")

    db.delete(ws)
    db.commit()
    return None

@router.get("/{id}/members", response_model=List[WorkspaceMemberOut])
def get_workspace_members(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db)
    members = db.query(WorkspaceMember).filter(WorkspaceMember.workspace_id == id).all()
    return members

@router.post("/{id}/members", response_model=WorkspaceMemberOut, status_code=status.HTTP_201_CREATED)
def add_workspace_member(
    id: int,
    member_in: AddWorkspaceMember,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db, required_roles=[WorkspaceRole.OWNER.value, WorkspaceRole.ADMIN.value])
    
    target_user = db.query(User).filter(User.email == member_in.email.lower()).first()
    if not target_user:
        raise HTTPException(status_code=404, detail=f"User with email '{member_in.email}' not found")

    existing = db.query(WorkspaceMember).filter(
        WorkspaceMember.workspace_id == id,
        WorkspaceMember.user_id == target_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="User is already a member of this workspace")

    ws = db.query(Workspace).filter(Workspace.id == id).first()

    member = WorkspaceMember(
        workspace_id=id,
        user_id=target_user.id,
        role=member_in.role
    )
    db.add(member)

    # Create notification for invited user
    notif = Notification(
        user_id=target_user.id,
        title="Workspace Invitation",
        message=f"You were added to workspace '{ws.name}' as {member_in.role}",
        type=NotificationType.MEMBER_INVITED.value,
        link=f"/workspaces/{id}"
    )
    db.add(notif)

    # Activity log
    act = ActivityLog(
        workspace_id=id,
        user_id=current_user.id,
        action="invited member",
        entity_type="workspace_member",
        entity_id=target_user.id,
        details=f"Added {target_user.full_name} ({target_user.email}) as {member_in.role}"
    )
    db.add(act)

    db.commit()
    db.refresh(member)
    return member

@router.put("/{id}/members/{user_id}/role", response_model=WorkspaceMemberOut)
def update_member_role(
    id: int,
    user_id: int,
    role_in: UpdateWorkspaceMemberRole,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db, required_roles=[WorkspaceRole.OWNER.value])

    member = db.query(WorkspaceMember).filter(
        WorkspaceMember.workspace_id == id,
        WorkspaceMember.user_id == user_id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found in this workspace")

    member.role = role_in.role
    db.commit()
    db.refresh(member)
    return member

@router.delete("/{id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_workspace_member(
    id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(id, current_user, db, required_roles=[WorkspaceRole.OWNER.value, WorkspaceRole.ADMIN.value])

    ws = db.query(Workspace).filter(Workspace.id == id).first()
    if ws.owner_id == user_id:
        raise HTTPException(status_code=400, detail="Cannot remove workspace owner")

    member = db.query(WorkspaceMember).filter(
        WorkspaceMember.workspace_id == id,
        WorkspaceMember.user_id == user_id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found in workspace")

    db.delete(member)
    db.commit()
    return None
