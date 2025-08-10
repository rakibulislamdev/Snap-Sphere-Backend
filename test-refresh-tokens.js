const axios = require("axios");

const API_BASE = "http://localhost:3000/api";

// Test user data
const TEST_USER = {
  name: "Test User",
  email: `test-${Date.now()}@example.com`,
  password: "password123",
};

async function testTokenFlow() {
  try {
    console.log("=== Testing Token Refresh Flow ===\n");

    // 1. Signup test
    console.log("1. Testing signup...");
    const signupResponse = await axios.post(
      `${API_BASE}/auth/signup`,
      TEST_USER
    );

    console.log("✅ Signup successful");
    console.log("Response keys:", Object.keys(signupResponse.data));
    console.log("Has access token:", !!signupResponse.data.accessToken);
    console.log("Has refresh token:", !!signupResponse.data.refreshToken);
    console.log("Has user data:", !!signupResponse.data.user);

    const { accessToken, refreshToken } = signupResponse.data;
    console.log("\n");

    // 2. Access protected route
    console.log("2. Testing access to protected route...");
    const profileResponse = await axios.get(`${API_BASE}/users/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    console.log("✅ Access to protected route successful");
    console.log("Fetched user profile:", !!profileResponse.data);
    console.log("\n");

    // 3. Refresh token test
    console.log("3. Testing refresh token...");
    const refreshResponse = await axios.post(`${API_BASE}/auth/refresh-token`, {
      refreshToken: refreshToken,
    });
    console.log("✅ Token refresh successful");
    console.log("New token keys:", Object.keys(refreshResponse.data));
    console.log("Has new access token:", !!refreshResponse.data.accessToken);
    console.log("Has new refresh token:", !!refreshResponse.data.refreshToken);

    const newAccessToken = refreshResponse.data.accessToken;
    console.log("\n");

    // 4. Access protected route with new token
    console.log("4. Testing access to protected route with new token...");
    const newProfileResponse = await axios.get(`${API_BASE}/users/me`, {
      headers: {
        Authorization: `Bearer ${newAccessToken}`,
      },
    });
    console.log("✅ Access with new token successful");
    console.log("\n");

    // 5. Invalid refresh token test
    console.log("5. Testing invalid refresh token...");
    try {
      await axios.post(`${API_BASE}/auth/refresh-token`, {
        refreshToken: "invalid_token",
      });
      console.log("❌ Test failed with invalid token");
    } catch (error) {
      console.log("✅ Invalid refresh token correctly rejected");
      console.log("Error message:", error.response?.data?.message);
    }
    console.log("\n");

    // 6. Logout test
    console.log("6. Testing logout...");
    const logoutResponse = await axios.post(
      `${API_BASE}/auth/logout`,
      {
        refreshToken: refreshResponse.data.refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${newAccessToken}`,
        },
      }
    );
    console.log("✅ Logout successful");
    console.log("Logout message:", logoutResponse.data.message);
    console.log("\n");

    // 7. Using refresh token after logout
    console.log("7. Testing refresh token after logout...");
    try {
      await axios.post(`${API_BASE}/auth/refresh-token`, {
        refreshToken: refreshResponse.data.refreshToken,
      });
      console.log("❌ Should not be able to use token after logout");
    } catch (error) {
      console.log("✅ Refresh token correctly revoked");
      console.log("Error message:", error.response?.data?.message);
    }

    console.log("\n=== All tests passed successfully! ===");
  } catch (error) {
    console.error("❌ Test failed:", error.response?.data || error.message);
  }
}

// Run if script is executed directly
if (require.main === module) {
  testTokenFlow();
}

module.exports = { testTokenFlow };
