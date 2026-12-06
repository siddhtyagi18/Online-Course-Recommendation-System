package com.coursewise;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CourseWiseIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void registerOnboardRecommendAndActivityFlow() throws Exception {
        String regBody = """
                {
                  "fullName": "Priya Verma",
                  "email": "priya.test@coursewise.ai",
                  "password": "Password123",
                  "educationLevel": "B.Tech CSE",
                  "currentSkills": ["Python", "SQL"],
                  "interestedDomains": ["Data Science", "Machine Learning"],
                  "careerGoal": "Data Scientist",
                  "preferredDifficulty": "Intermediate",
                  "preferredDuration": "Medium (15-30h)",
                  "preferredLanguage": "English"
                }
                """;
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                .andReturn();

        String token = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/users/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.careerGoal").value("Data Scientist"))
                .andExpect(jsonPath("$.currentSkills", hasItem("Python")));

        mockMvc.perform(get("/api/courses?category=Data Science&sort=highest_rated"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))));

        mockMvc.perform(get("/api/recommendations")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations", hasSize(greaterThanOrEqualTo(5))));

        mockMvc.perform(post("/api/wishlist/1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/progress")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":1,\"status\":\"COMPLETED\",\"progressPercent\":100}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":1,\"rating\":5.0,\"comment\":\"Excellent hands-on Python course!\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.comment").value("Excellent hands-on Python course!"));

        mockMvc.perform(get("/api/dashboard/student")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedCount").value(1))
                .andExpect(jsonPath("$.savedCount").value(1));
    }

    @Test
    void roleBasedAuthorizationAndAdminCrud() throws Exception {
        String studentToken = loginAndGetToken("student@coursewise.ai", "Student@123");
        String adminToken = loginAndGetToken("admin@coursewise.ai", "Admin@123");

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCourses").value(greaterThanOrEqualTo(25)));

        String newCourse = """
                {
                  "title": "MLOps with Docker and FastAPI",
                  "description": "Deploy ML pipelines cleanly.",
                  "instructor": "Dr. Test",
                  "platform": "CourseWise Academy",
                  "categoryId": 2,
                  "difficulty": "Intermediate",
                  "durationHours": 16,
                  "price": 29.99,
                  "language": "English",
                  "skills": ["Python", "Docker", "FastAPI"],
                  "tags": ["mlops", "docker"]
                }
                """;
        MvcResult createRes = mockMvc.perform(post("/api/courses")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(newCourse))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("MLOps with Docker and FastAPI"))
                .andReturn();

        long createdId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/courses/" + createdId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }
}
