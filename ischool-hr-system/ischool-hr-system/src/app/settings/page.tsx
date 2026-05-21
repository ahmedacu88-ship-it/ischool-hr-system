"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Palette,
  Globe,
  Bell,
  Shield,
  Database,
  Upload,
  Save,
  Moon,
  Sun,
  Monitor,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("appearance");
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    schoolName: "The International School of Elite Education",
    language: "en",
    notifications: {
      email: true,
      browser: true,
      birthdays: true,
      contractExpiry: true,
      attendanceAlerts: true,
    },
    backup: {
      autoBackup: true,
      frequency: "daily",
    },
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        toast.success("Settings saved successfully");
      } else {
        toast.error("Failed to save settings");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "backup", label: "Backup & Data", icon: Database },
    { id: "security", label: "Security", icon: Shield },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Manage system preferences and configurations
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:w-64 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-school-primary text-white shadow-lg shadow-school-primary/25"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
          >
            {activeTab === "appearance" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Theme
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        theme === "light"
                          ? "border-school-primary bg-school-primary/5"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                    >
                      <Sun className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                      <p className="text-sm font-medium">Light</p>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        theme === "dark"
                          ? "border-school-primary bg-school-primary/5"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                    >
                      <Moon className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
                      <p className="text-sm font-medium">Dark</p>
                    </button>
                    <button
                      onClick={() => setTheme("system")}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        theme === "system"
                          ? "border-school-primary bg-school-primary/5"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                    >
                      <Monitor className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                      <p className="text-sm font-medium">System</p>
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    School Information
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        School Name
                      </label>
                      <input
                        type="text"
                        value={settings.schoolName}
                        onChange={(e) =>
                          setSettings({ ...settings, schoolName: e.target.value })
                        }
                        className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        School Logo
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                          <Upload className="w-6 h-6 text-gray-400" />
                        </div>
                        <Button variant="secondary" size="sm">
                          <Upload className="w-4 h-4" />
                          Upload Logo
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Language
                  </h3>
                  <div className="flex gap-4">
                    <button
                      onClick={() => setSettings({ ...settings, language: "en" })}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                        settings.language === "en"
                          ? "border-school-primary bg-school-primary/5 text-school-primary"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <Globe className="w-4 h-4 inline mr-2" />
                      English
                    </button>
                    <button
                      onClick={() => setSettings({ ...settings, language: "ar" })}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                        settings.language === "ar"
                          ? "border-school-primary bg-school-primary/5 text-school-primary"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <Globe className="w-4 h-4 inline mr-2" />
                      العربية
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Notification Preferences
                </h3>
                {Object.entries(settings.notifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}
                      </p>
                      <p className="text-xs text-gray-500">
                        Receive notifications for {key.toLowerCase().replace(/([A-Z])/g, " $1")}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          notifications: {
                            ...settings.notifications,
                            [key]: !value,
                          },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        value ? "bg-school-primary" : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                          value ? "translate-x-6" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "backup" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Automatic Backup
                  </h3>
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        Enable Auto-Backup
                      </p>
                      <p className="text-xs text-gray-500">
                        Automatically backup your data
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          backup: {
                            ...settings.backup,
                            autoBackup: !settings.backup.autoBackup,
                          },
                        })
                      }
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        settings.backup.autoBackup
                          ? "bg-school-primary"
                          : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                          settings.backup.autoBackup ? "translate-x-6" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Backup Frequency
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {["daily", "weekly", "monthly"].map((freq) => (
                      <button
                        key={freq}
                        onClick={() =>
                          setSettings({
                            ...settings,
                            backup: { ...settings.backup, frequency: freq },
                          })
                        }
                        className={`p-3 rounded-xl border-2 text-sm font-medium capitalize transition-all ${
                          settings.backup.frequency === freq
                            ? "border-school-primary bg-school-primary/5 text-school-primary"
                            : "border-gray-200 dark:border-gray-700"
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Manual Backup
                  </h3>
                  <Button variant="secondary">
                    <Database className="w-4 h-4" />
                    Backup Now
                  </Button>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Password
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Current Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Two-Factor Authentication
                  </h3>
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        Enable 2FA
                      </p>
                      <p className="text-xs text-gray-500">
                        Add an extra layer of security
                      </p>
                    </div>
                    <button className="w-12 h-6 rounded-full bg-gray-300 dark:bg-gray-600 relative">
                      <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
              <Button onClick={handleSave} isLoading={isSaving} className="w-full sm:w-auto">
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
