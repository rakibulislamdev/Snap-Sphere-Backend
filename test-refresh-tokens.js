const axios = require("axios");

const API_মূল = "http://localhost:3000/api";

// পরীক্ষা তথ্য
const পরীক্ষা_ব্যবহারকারী = {
  নাম: "পরীক্ষা ব্যবহারকারী",
  ইমেইল: `test-${Date.now()}@example.com`,
  পাসওয়ার্ড: "password123",
};

async function টোকেন_প্রবাহ_পরীক্ষা() {
  try {
    console.log("=== টোকেন রিফ্রেশ প্রবাহ পরীক্ষা ===\n");

    // ১. সাইনআপ পরীক্ষা
    console.log("১. সাইনআপ পরীক্ষা...");
    const সাইনআপ_প্রতিক্রিয়া = await axios.post(
      `${API_মূল}/auth/signup`,
      পরীক্ষা_ব্যবহারকারী
    );

    console.log("✅ সাইনআপ সফল");
    console.log("প্রতিক্রিয়ার কাঠামো:", Object.keys(সাইনআপ_প্রতিক্রিয়া.data));
    console.log("অ্যাক্সেস টোকেন আছে:", !!সাইনআপ_প্রতিক্রিয়া.data.accessToken);
    console.log("রিফ্রেশ টোকেন আছে:", !!সাইনআপ_প্রতিক্রিয়া.data.refreshToken);
    console.log("ব্যবহারকারী তথ্য আছে:", !!সাইনআপ_প্রতিক্রিয়া.data.user);

    const { accessToken, refreshToken } = সাইনআপ_প্রতিক্রিয়া.data;
    console.log("\n");

    // ২. সুরক্ষিত রুটে অ্যাক্সেস পরীক্ষা
    console.log("২. সুরক্ষিত রুটে অ্যাক্সেস পরীক্ষা...");
    const প্রোফাইল_প্রতিক্রিয়া = await axios.get(`${API_মূল}/users/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    console.log("✅ সুরক্ষিত রুটে অ্যাক্সেস সফল");
    console.log(
      "ব্যবহারকারী প্রোফাইল আনা হয়েছে:",
      !!প্রোফাইল_প্রতিক্রিয়া.data
    );
    console.log("\n");

    // ৩. রিফ্রেশ টোকেন পরীক্ষা
    console.log("৩. রিফ্রেশ টোকেন পরীক্ষা...");
    const রিফ্রেশ_প্রতিক্রিয়া = await axios.post(
      `${API_মূল}/auth/refresh-token`,
      {
        refreshToken: refreshToken,
      }
    );
    console.log("✅ টোকেন রিফ্রেশ সফল");
    console.log(
      "নতুন টোকেন পাওয়া গেছে:",
      Object.keys(রিফ্রেশ_প্রতিক্রিয়া.data)
    );
    console.log(
      "নতুন অ্যাক্সেস টোকেন আছে:",
      !!রিফ্রেশ_প্রতিক্রিয়া.data.accessToken
    );
    console.log(
      "নতুন রিফ্রেশ টোকেন আছে:",
      !!রিফ্রেশ_প্রতিক্রিয়া.data.refreshToken
    );

    const নতুন_অ্যাক্সেস_টোকেন = রিফ্রেশ_প্রতিক্রিয়া.data.accessToken;
    console.log("\n");

    // ৪. নতুন টোকেন দিয়ে সুরক্ষিত রুটে অ্যাক্সেস
    console.log("৪. নতুন টোকেন দিয়ে সুরক্ষিত রুটে অ্যাক্সেস...");
    const নতুন_প্রোফাইল_প্রতিক্রিয়া = await axios.get(`${API_মূল}/users/me`, {
      headers: {
        Authorization: `Bearer ${নতুন_অ্যাক্সেস_টোকেন}`,
      },
    });
    console.log("✅ নতুন টোকেন দিয়ে সুরক্ষিত রুটে অ্যাক্সেস সফল");
    console.log("\n");

    // ৫. অবৈধ রিফ্রেশ টোকেন পরীক্ষা
    console.log("৫. অবৈধ রিফ্রেশ টোকেন পরীক্ষা...");
    try {
      await axios.post(`${API_মূল}/auth/refresh-token`, {
        refreshToken: "অবৈধ_টোকেন",
      });
      console.log("❌ অবৈধ টোকেন দিয়ে পরীক্ষা ব্যর্থ");
    } catch (error) {
      console.log("✅ অবৈধ রিফ্রেশ টোকেন সঠিকভাবে প্রত্যাখ্যান");
      console.log("ত্রুটি বার্তা:", error.response?.data?.message);
    }
    console.log("\n");

    // ৬. লগআউট পরীক্ষা
    console.log("৬. লগআউট পরীক্ষা...");
    const লগআউট_প্রতিক্রিয়া = await axios.post(
      `${API_মূল}/auth/logout`,
      {
        refreshToken: রিফ্রেশ_প্রতিক্রিয়া.data.refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${নতুন_অ্যাক্সেস_টোকেন}`,
        },
      }
    );
    console.log("✅ লগআউট সফল");
    console.log("লগআউট বার্তা:", লগআউট_প্রতিক্রিয়া.data.message);
    console.log("\n");

    // ৭. লগআউট পরে রিফ্রেশ টোকেন ব্যবহার
    console.log("৭. লগআউট পরে রিফ্রেশ টোকেন ব্যবহার...");
    try {
      await axios.post(`${API_মূল}/auth/refresh-token`, {
        refreshToken: রিফ্রেশ_প্রতিক্রিয়া.data.refreshToken,
      });
      console.log("❌ লগআউট পরে টোকেন ব্যবহার করা উচিত নয়");
    } catch (error) {
      console.log("✅ রিফ্রেশ টোকেন সঠিকভাবে বাতিল");
      console.log("ত্রুটি বার্তা:", error.response?.data?.message);
    }

    console.log("\n=== সমস্ত পরীক্ষা সফল! ===");
  } catch (error) {
    console.error("❌ পরীক্ষা ব্যর্থ:", error.response?.data || error.message);
  }
}

// যদি সরাসরি স্ক্রিপ্ট চালানো হয়
if (require.main === module) {
  টোকেন_প্রবাহ_পরীক্ষা();
}

module.exports = { টোকেন_প্রবাহ_পরীক্ষা };
