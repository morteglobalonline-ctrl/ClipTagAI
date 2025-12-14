"""
ClipTagAI Backend Tests
Comprehensive API tests for all endpoints
"""
import pytest
import httpx
import asyncio
import time

BASE_URL = "http://localhost:8001/api"

# Test user data
TEST_USER = {
    "email": f"test_{int(time.time())}@cliptagai.com",
    "password": "TestPass123",
    "name": "Test User"
}

# Global token storage
TOKEN = None
USER_ID = None
PROJECT_ID = None
JOB_ID = None


class TestAuth:
    """Authentication tests"""
    
    @pytest.mark.asyncio
    async def test_register(self):
        global TOKEN, USER_ID
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/auth/register",
                json=TEST_USER
            )
            assert response.status_code == 201, f"Registration failed: {response.text}"
            data = response.json()
            assert "user" in data
            assert "token" in data
            assert data["user"]["email"] == TEST_USER["email"]
            TOKEN = data["token"]["access_token"]
            USER_ID = data["user"]["id"]
    
    @pytest.mark.asyncio
    async def test_duplicate_registration(self):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/auth/register",
                json=TEST_USER
            )
            assert response.status_code == 400
            assert "already registered" in response.json()["detail"]
    
    @pytest.mark.asyncio
    async def test_login(self):
        global TOKEN
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/auth/login",
                json={
                    "email": TEST_USER["email"],
                    "password": TEST_USER["password"]
                }
            )
            assert response.status_code == 200, f"Login failed: {response.text}"
            data = response.json()
            assert "token" in data
            TOKEN = data["token"]["access_token"]
    
    @pytest.mark.asyncio
    async def test_login_invalid_password(self):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/auth/login",
                json={
                    "email": TEST_USER["email"],
                    "password": "wrongpassword"
                }
            )
            assert response.status_code == 401
    
    @pytest.mark.asyncio
    async def test_get_me(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/auth/me",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["email"] == TEST_USER["email"]
    
    @pytest.mark.asyncio
    async def test_get_credits(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/auth/credits",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert "plan" in data
            assert "credits" in data
            assert "videos_remaining" in data["credits"]
    
    @pytest.mark.asyncio
    async def test_unauthorized_access(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{BASE_URL}/auth/me")
            assert response.status_code == 401


class TestProjects:
    """Project CRUD tests"""
    
    @pytest.mark.asyncio
    async def test_create_project(self):
        global PROJECT_ID
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/projects",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={
                    "name": "Test Project",
                    "type": "auto_clip"
                }
            )
            assert response.status_code == 201, f"Create project failed: {response.text}"
            data = response.json()
            assert data["name"] == "Test Project"
            assert data["type"] == "auto_clip"
            assert data["status"] == "draft"
            PROJECT_ID = data["id"]
    
    @pytest.mark.asyncio
    async def test_list_projects(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/projects",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert "projects" in data
            assert "total" in data
            assert data["total"] >= 1
    
    @pytest.mark.asyncio
    async def test_get_project(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/projects/{PROJECT_ID}",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["id"] == PROJECT_ID
    
    @pytest.mark.asyncio
    async def test_update_project(self):
        async with httpx.AsyncClient() as client:
            response = await client.patch(
                f"{BASE_URL}/projects/{PROJECT_ID}",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={"name": "Updated Project Name"}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["name"] == "Updated Project Name"
    
    @pytest.mark.asyncio
    async def test_get_nonexistent_project(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/projects/nonexistent-id",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 404


class TestTools:
    """Tool API tests"""
    
    @pytest.mark.asyncio
    async def test_auto_clip(self):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/tools/auto-clip",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={
                    "video_url": "https://www.w3schools.com/html/mov_bbb.mp4",
                    "num_clips": 3,
                    "clip_duration_min": 5,
                    "clip_duration_max": 10
                }
            )
            assert response.status_code == 200, f"Auto clip failed: {response.text}"
            data = response.json()
            assert "project_id" in data
            assert "job_id" in data
            assert data["status"] == "queued"
    
    @pytest.mark.asyncio
    async def test_split_screen(self):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/tools/split-screen",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={
                    "layout": "top_bottom",
                    "top_video_url": "https://example.com/video1.mp4",
                    "bottom_video_url": "https://example.com/video2.mp4"
                }
            )
            assert response.status_code == 200, f"Split screen failed: {response.text}"
            data = response.json()
            assert "job_id" in data
    
    @pytest.mark.asyncio
    async def test_voiceover(self):
        """Test voiceover tool - also sets JOB_ID for job status tests"""
        global JOB_ID
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{BASE_URL}/tools/voiceover",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={
                    "text": "Hello, this is a test voiceover for ClipTagAI.",
                    "language": "en",
                    "gender": "default"
                }
            )
            assert response.status_code == 200, f"Voiceover failed: {response.text}"
            data = response.json()
            assert "job_id" in data
            assert "project_id" in data
            assert data["status"] == "queued"
            # Use voiceover job for job status tests (always succeeds quickly)
            JOB_ID = data["job_id"]


class TestJobs:
    """Job API tests"""
    
    @pytest.mark.asyncio
    async def test_job_status(self):
        # Wait for voiceover job to complete (TTS is fast, ~3-5 seconds)
        await asyncio.sleep(5)
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/jobs/{JOB_ID}/status",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200, f"Job status failed: {response.text}"
            data = response.json()
            assert data["status"] == "completed", f"Job not completed: {data}"
            assert data["progress"] == 100
    
    @pytest.mark.asyncio
    async def test_job_details(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/jobs/{JOB_ID}",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert "output_data" in data
            assert "logs" in data
            # Voiceover returns audio_url and voice info
            assert "audio_url" in data["output_data"] or "audio_download_url" in data["output_data"]
            assert "voice_used" in data["output_data"]
    
    @pytest.mark.asyncio
    async def test_list_jobs(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{BASE_URL}/jobs",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            assert response.status_code == 200
            data = response.json()
            assert "jobs" in data
            assert data["total"] >= 1


class TestCredits:
    """Credit system tests"""
    
    @pytest.mark.asyncio
    async def test_credit_deduction(self):
        async with httpx.AsyncClient() as client:
            # Get initial credits
            response = await client.get(
                f"{BASE_URL}/auth/credits",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            initial = response.json()["credits"]["videos_remaining"]
            
            # Use split-screen tool (which deducts credits)
            await client.post(
                f"{BASE_URL}/tools/split-screen",
                headers={"Authorization": f"Bearer {TOKEN}"},
                json={
                    "layout": "top_bottom",
                    "top_video_url": "https://www.w3schools.com/html/mov_bbb.mp4",
                    "bottom_video_url": "https://www.w3schools.com/html/mov_bbb.mp4"
                }
            )
            
            # Check credits decreased
            response = await client.get(
                f"{BASE_URL}/auth/credits",
                headers={"Authorization": f"Bearer {TOKEN}"}
            )
            after = response.json()["credits"]["videos_remaining"]
            assert after < initial


class TestHealth:
    """Health check tests"""
    
    @pytest.mark.asyncio
    async def test_root(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{BASE_URL}/")
            assert response.status_code == 200
            data = response.json()
            assert data["service"] == "ClipTagAI API"
    
    @pytest.mark.asyncio
    async def test_health(self):
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{BASE_URL}/health")
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "healthy"
            assert data["database"] == "connected"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--asyncio-mode=auto"])
