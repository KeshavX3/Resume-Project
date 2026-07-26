from datetime import datetime, timedelta
from app.database.session import SessionLocal, engine, Base
from app.models.models import (
    User, Workspace, WorkspaceMember, WorkspaceRole,
    Project, ProjectStatus, PriorityLevel, Task, TaskStatus,
    Notification, NotificationType, ActivityLog
)
from app.auth.password import get_password_hash

def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).filter(User.email == "alex@devsync.io").first():
        print("Database already contains demo data.")
        db.close()
        return

    print("Seeding database with production demo data...")

    # 1. Users
    user1 = User(
        email="alex@devsync.io",
        full_name="Alex Rivera",
        hashed_password=get_password_hash("password123"),
        avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        bio="Lead Architect & Engineering Director at DevSync."
    )
    user2 = User(
        email="sarah@devsync.io",
        full_name="Sarah Chen",
        hashed_password=get_password_hash("password123"),
        avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        bio="Senior Frontend Engineer specializing in React & UI/UX."
    )
    user3 = User(
        email="david@devsync.io",
        full_name="David Kim",
        hashed_password=get_password_hash("password123"),
        avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        bio="Full Stack Developer & Systems Specialist."
    )

    db.add_all([user1, user2, user3])
    db.commit()
    db.refresh(user1)
    db.refresh(user2)
    db.refresh(user3)

    # 2. Workspaces
    ws = Workspace(
        name="Acme Platform Engineering",
        slug="acme-engineering",
        description="Core infrastructure and web application services workspace",
        owner_id=user1.id
    )
    db.add(ws)
    db.commit()
    db.refresh(ws)

    # 3. Workspace Members
    m1 = WorkspaceMember(workspace_id=ws.id, user_id=user1.id, role=WorkspaceRole.OWNER.value)
    m2 = WorkspaceMember(workspace_id=ws.id, user_id=user2.id, role=WorkspaceRole.ADMIN.value)
    m3 = WorkspaceMember(workspace_id=ws.id, user_id=user3.id, role=WorkspaceRole.MEMBER.value)
    db.add_all([m1, m2, m3])

    # 4. Projects
    p1 = Project(
        workspace_id=ws.id,
        name="DevSync Cloud Platform v2.0",
        description="Architecting high throughput API services, real-time collaboration engines, and JWT security.",
        status=ProjectStatus.IN_PROGRESS.value,
        priority=PriorityLevel.URGENT.value,
        deadline=datetime.utcnow() + timedelta(days=20),
        created_by=user1.id
    )
    p2 = Project(
        workspace_id=ws.id,
        name="Mobile App React Native Migration",
        description="Migrating cross-platform client app to modern React Native architecture.",
        status=ProjectStatus.PLANNING.value,
        priority=PriorityLevel.HIGH.value,
        deadline=datetime.utcnow() + timedelta(days=45),
        created_by=user2.id
    )
    p3 = Project(
        workspace_id=ws.id,
        name="Design System & Glassmorphism UI",
        description="Linear & Notion inspired component library, dark mode tokens, and accessible animations.",
        status=ProjectStatus.IN_PROGRESS.value,
        priority=PriorityLevel.MEDIUM.value,
        deadline=datetime.utcnow() + timedelta(days=12),
        created_by=user2.id
    )

    db.add_all([p1, p2, p3])
    db.commit()
    db.refresh(p1)
    db.refresh(p2)
    db.refresh(p3)

    # 5. Tasks for Project 1
    t1 = Task(
        project_id=p1.id,
        title="Setup FastAPI JWT Security Middleware & Auth Endpoints",
        description="Implement OAuth2 Password bearer token authentication, bcrypt hashing, and route protection.",
        priority=PriorityLevel.URGENT.value,
        status=TaskStatus.COMPLETED.value,
        due_date=datetime.utcnow() - timedelta(days=1),
        assigned_to_id=user1.id,
        created_by_id=user1.id
    )
    t2 = Task(
        project_id=p1.id,
        title="Build Multi-Column Drag and Drop Kanban Board",
        description="Implement smooth drag and drop UI using @hello-pangea/dnd with optimistic state updates.",
        priority=PriorityLevel.HIGH.value,
        status=TaskStatus.IN_PROGRESS.value,
        due_date=datetime.utcnow() + timedelta(days=3),
        assigned_to_id=user2.id,
        created_by_id=user1.id
    )
    t3 = Task(
        project_id=p1.id,
        title="Design Normalized PostgreSQL Database Schema & Indexes",
        description="Create normalized tables for users, workspaces, projects, tasks, notifications, and activity logs.",
        priority=PriorityLevel.HIGH.value,
        status=TaskStatus.COMPLETED.value,
        due_date=datetime.utcnow() - timedelta(days=2),
        assigned_to_id=user3.id,
        created_by_id=user1.id
    )
    t4 = Task(
        project_id=p1.id,
        title="Implement Global Command-K Search & Notification Center",
        description="Keyboard shortcuts for instant global search across projects, tasks, and team members.",
        priority=PriorityLevel.MEDIUM.value,
        status=TaskStatus.REVIEW.value,
        due_date=datetime.utcnow() + timedelta(days=5),
        assigned_to_id=user2.id,
        created_by_id=user1.id
    )
    t5 = Task(
        project_id=p1.id,
        title="Configure Production Recharts Analytics & Metric Cards",
        description="Display real-time task distribution charts, productivity percentages, and activity streams.",
        priority=PriorityLevel.MEDIUM.value,
        status=TaskStatus.TODO.value,
        due_date=datetime.utcnow() + timedelta(days=7),
        assigned_to_id=user3.id,
        created_by_id=user1.id
    )

    # Tasks for Project 3
    t6 = Task(
        project_id=p3.id,
        title="Define Slate Dark Mode Tokens & Tailwind Utilities",
        description="Configure rich color palette (#0B0F17 background, #161F30 panels, subtle indigo borders).",
        priority=PriorityLevel.HIGH.value,
        status=TaskStatus.COMPLETED.value,
        due_date=datetime.utcnow() - timedelta(days=3),
        assigned_to_id=user2.id,
        created_by_id=user2.id
    )
    t7 = Task(
        project_id=p3.id,
        title="Refine Priority & Status Micro-Badge Components",
        description="Create glowing status indicators for Low, Medium, High, Urgent priorities.",
        priority=PriorityLevel.LOW.value,
        status=TaskStatus.IN_PROGRESS.value,
        due_date=datetime.utcnow() + timedelta(days=4),
        assigned_to_id=user2.id,
        created_by_id=user2.id
    )

    db.add_all([t1, t2, t3, t4, t5, t6, t7])

    # 6. Notifications
    n1 = Notification(
        user_id=user1.id,
        title="New Task Assigned",
        message="You were assigned to 'Setup FastAPI JWT Security Middleware & Auth Endpoints'",
        type=NotificationType.TASK_ASSIGNED.value,
        link=f"/projects/{p1.id}",
        is_read=True
    )
    n2 = Notification(
        user_id=user1.id,
        title="Upcoming Deadline",
        message=f"Project 'DevSync Cloud Platform v2.0' deadline is approaching in 20 days.",
        type=NotificationType.DEADLINE_NEAR.value,
        link=f"/projects/{p1.id}",
        is_read=False
    )
    n3 = Notification(
        user_id=user1.id,
        title="Team Member Joined",
        message="Sarah Chen joined Acme Platform Engineering as Admin",
        type=NotificationType.MEMBER_INVITED.value,
        link=f"/workspaces/{ws.id}",
        is_read=False
    )
    db.add_all([n1, n2, n3])

    # 7. Activity Logs
    act1 = ActivityLog(
        workspace_id=ws.id,
        user_id=user1.id,
        action="created workspace",
        entity_type="workspace",
        entity_id=ws.id,
        details="Created workspace 'Acme Platform Engineering'"
    )
    act2 = ActivityLog(
        workspace_id=ws.id,
        user_id=user1.id,
        action="created project",
        entity_type="project",
        entity_id=p1.id,
        details="Created project 'DevSync Cloud Platform v2.0'"
    )
    act3 = ActivityLog(
        workspace_id=ws.id,
        user_id=user2.id,
        action="moved task to In Progress",
        entity_type="task",
        entity_id=t2.id,
        details="Changed status of 'Build Multi-Column Drag and Drop Kanban Board'"
    )
    db.add_all([act1, act2, act3])

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_data()
