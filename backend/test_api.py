import urllib.request
import urllib.parse
import json

BASE_URL = "http://127.0.0.1:8000/api"

def run_test():
    print("Testing DevSync API endpoints...")

    # 1. Register new user
    import time
    user_email = f"test.eng.{int(time.time())}@devsync.io"

    reg_payload = json.dumps({
        "full_name": "Test Engineer",
        "email": user_email,
        "password": "password123"
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{BASE_URL}/auth/register",
        data=reg_payload,
        headers={"Content-Type": "application/json"}
    )

    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        token = res["access_token"]
        print("[OK] Registration successful, JWT token acquired!")

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    # 2. Get Me
    req = urllib.request.Request(f"{BASE_URL}/auth/me", headers=headers)
    with urllib.request.urlopen(req) as resp:
        user = json.loads(resp.read().decode())
        print(f"[OK] Authenticated User: {user['full_name']} ({user['email']})")

    # 3. Get Workspaces
    req = urllib.request.Request(f"{BASE_URL}/workspaces", headers=headers)
    with urllib.request.urlopen(req) as resp:
        workspaces = json.loads(resp.read().decode())
        print(f"[OK] Workspaces found: {len(workspaces)} - {workspaces[0]['name']}")
        ws_id = workspaces[0]["id"]

    # 4. Create a Project
    proj_payload = json.dumps({
        "name": "Backend Test Service",
        "description": "Integration testing project",
        "status": "In Progress",
        "priority": "High"
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{BASE_URL}/workspaces/{ws_id}/projects",
        data=proj_payload,
        headers=headers
    )
    with urllib.request.urlopen(req) as resp:
        proj = json.loads(resp.read().decode())
        print(f"[OK] Created Project: {proj['name']} (ID: {proj['id']})")
        proj_id = proj["id"]

    # 5. Create a Task
    task_payload = json.dumps({
        "title": "Write unit & integration tests",
        "description": "Ensure endpoints return 200 OK",
        "priority": "High",
        "status": "In Progress"
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{BASE_URL}/projects/{proj_id}/tasks",
        data=task_payload,
        headers=headers
    )
    with urllib.request.urlopen(req) as resp:
        task = json.loads(resp.read().decode())
        print(f"[OK] Created Task: '{task['title']}' (ID: {task['id']})")
        task_id = task["id"]

    # 6. Update Task Status (Kanban Drop)
    status_payload = json.dumps({"status": "Completed"}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/tasks/{task_id}/status",
        data=status_payload,
        headers=headers,
        method="PATCH"
    )
    with urllib.request.urlopen(req) as resp:
        updated_task = json.loads(resp.read().decode())
        print(f"[OK] Moved Task to '{updated_task['status']}'")

    # 7. Get Dashboard Stats
    req = urllib.request.Request(f"{BASE_URL}/dashboard/stats?workspace_id={ws_id}", headers=headers)
    with urllib.request.urlopen(req) as resp:
        stats = json.loads(resp.read().decode())
        print(f"[OK] Dashboard Stats: Total Tasks: {stats['total_tasks']}, Completed: {stats['completed_tasks']}, Productivity Rate: {stats['productivity_rate']}%")

    print("\nAll DevSync API verification tests passed with 100% success!")

if __name__ == "__main__":
    run_test()
