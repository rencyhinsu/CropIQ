// src/i18n.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Translation files
const resources = {
  en: {
    translation: {
      signin: "Sign In",
      signup: "Sign Up",
      email: "Email",
      password: "Password",
      name: "Full Name",
      location: "Location",
      farmSize: "Farm Size (acres)",
      soilType: "Soil Type",
      climate: "Climate Type",
      budget: "Budget Range",
      previousCrop: "Previous Crop",
      notes: "Additional Notes",
      analyze: "Analyze",
      logout: "Logout",
      connectFarmers: "🤝 Connect Farmers",
      capture: "📷 Capture / Upload",
      getCropRecommendations: "Get Crop Recommendations →",
    },
  },
  hi: {
    translation: {
      signin: "साइन इन करें",
      signup: "खाता बनाएं",
      email: "ईमेल",
      password: "पासवर्ड",
      name: "पूरा नाम",
      location: "स्थान",
      farmSize: "खेती का आकार (एकड़)",
      soilType: "मिट्टी का प्रकार",
      climate: "जलवायु प्रकार",
      budget: "बजट सीमा",
      previousCrop: "पिछली फसल",
      notes: "अतिरिक्त नोट्स",
      analyze: "विश्लेषण करें",
      logout: "लॉगआउट",
      connectFarmers: "🤝 किसानों से जुड़ें",
      capture: "📷 कैप्चर / अपलोड",
      getCropRecommendations: "फसल सिफारिशें प्राप्त करें →",
    },
  },
  gu: {
    translation: {
      signin: "સાઇન ઇન કરો",
      signup: "એકાઉન્ટ બનાવો",
      email: "ઈમેઇલ",
      password: "પાસવર્ડ",
      name: "પૂરું નામ",
      location: "સ્થાન",
      farmSize: "ખેતરનું કદ (એકર)",
      soilType: "માટીની જાતિ",
      climate: "હવામાન પ્રકાર",
      budget: "બજેટ",
      previousCrop: "અગાઉની પાક",
      notes: "વધારાની નોંધો",
      analyze: "વિશ્લેષણ કરો",
      logout: "લોગઆઉટ",
      connectFarmers: "🤝 ખેડૂતો સાથે જોડાઓ",
      capture: "📷 કેપ્ચર / અપલોડ",
      getCropRecommendations: "પાકની ભલામણ મેળવો →",
    },
  },
};

i18n
  .use(LanguageDetector) // detects browser language
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
