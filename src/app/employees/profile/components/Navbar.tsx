"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { IoLogOut, IoClose } from "react-icons/io5";
import {
  FaAddressBook,
  FaBookReader,
  FaUsers,
  FaCarSide,
  FaBuilding,
} from "react-icons/fa";

type NavbarProps = {
  onChangeTab: (
    tab: "profile" | "rules" | "Employees" | "Drivers" | "Companies" | "RegisterDays",
  ) => void;
  role?: string;
};

export default function Navbar({ onChangeTab, role }: NavbarProps) {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken") as string;
    const accessToken = localStorage.getItem("accessToken") as string;
    await axios.post(`${process.env.NEXT_PUBLIC_API}/api/employee/logout`, {
      refreshToken,
      accessToken,
    });
    localStorage.clear();
    router.push("/");
  };

  return (
    <>
      <nav className="w-full h-16 flex items-center justify-between px-2 sm:px-4 md:px-6 bg-linear-to-r from-blue-600 to-blue-800 shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-1 sm:gap-3 min-w-0">
          <div className="bg-white p-2 rounded-lg shadow-md shrink-0 min-w-fit">
            <div className="font-bold text-lg md:text-xl text-blue-600">
              🕊️ Blue Bird
            </div>
          </div>

          <button
            onClick={() => onChangeTab("profile")}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
          >
            <FaAddressBook />
            <span className="hidden sm:inline">الملف الشخصي</span>
          </button>

          <button
            onClick={() => onChangeTab("rules")}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
          >
            <FaBookReader />
            <span className="hidden sm:inline">سياسة الشركة</span>
          </button>
          <button
            onClick={() => onChangeTab("Drivers")}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
          >
            <FaCarSide />
            <span className="hidden sm:inline">السائقين</span>
          </button>
          <button
            onClick={() => onChangeTab("Companies")}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
          >
            <FaBuilding />
            <span className="hidden sm:inline">الشركات</span>
          </button>
          <button
            onClick={() => onChangeTab("RegisterDays")}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
          >
            <FaBuilding />
            <span className="hidden sm:inline">ايام التسجيل</span>
          </button>

          {role === "admin" && (
            <button
              onClick={() => onChangeTab("Employees")}
              className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group shrink-0"
            >
              <FaUsers />
              <span className="hidden sm:inline">الموظفين</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="px-2 sm:px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 transition-all duration-200 flex items-center gap-1 sm:gap-2 group"
          >
            <IoLogOut />
            <span className="hidden sm:inline">تسجيل الخروج</span>
          </button>
        </div>
      </nav>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                تأكيد تسجيل الخروج
              </h3>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <IoClose className="text-xl" />
              </button>
            </div>

            <p className="text-gray-600 mb-8 text-right">
              هل أنت متأكد من رغبتك في تسجيل الخروج من النظام؟
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                إلغاء
              </button>
              <button
                onClick={handleLogout}
                className="px-6 py-3 rounded-lg bg-linear-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg font-medium flex items-center gap-2"
              >
                <IoLogOut />
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
