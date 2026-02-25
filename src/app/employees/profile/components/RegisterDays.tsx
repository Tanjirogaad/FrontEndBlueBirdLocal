"use client";

import axios from "axios";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  FaBuilding,
  FaChevronDown,
  FaToggleOn,
  FaToggleOff,
} from "react-icons/fa";

// تعريف الأنواع
interface Action {
  type: "extra" | "deduction" | "advance" | "cover";
  reason?: string;
  amount: number;
}

interface DayData {
  checkin: boolean;
  checkout: boolean;
  actions: Action[];
  note: string;
}

interface Driver {
  id: number;
  name: string;
  line: string;
  daysData: DayData[];
}

interface Company {
  _id: string;
  Name: string;
  NameEN?: string;
  isActive: boolean; // تأتي من قاعدة البيانات
}

type PopupData =
  | null
  | { driverIndex: number; dayIndex: number; type: "note"; noteText: string }
  | {
      driverIndex: number;
      dayIndex: number;
      type: "extra" | "deduction" | "advance" | "cover";
      reason?: string;
      amount?: string;
    };

// دوال مساعدة خالصة
const calculateDayValue = (day: DayData): number => {
  let total = 0;
  if (day.checkin) total += 0.5;
  if (day.checkout) total += 0.5;
  return total;
};

const calculateDriverTotals = (daysData: DayData[]) => {
  let totalDays = 0;
  let totalMoney = 0;
  daysData.forEach((day) => {
    totalDays += calculateDayValue(day);
    day.actions.forEach((a) => {
      if (a.type === "extra") totalMoney += a.amount;
      if (a.type === "deduction") totalMoney -= a.amount;
      if (a.type === "advance") totalMoney -= a.amount;
      if (a.type === "cover") totalMoney += a.amount;
    });
  });
  return { totalDays: totalDays.toFixed(1), totalMoney };
};

const getActionStyle = (type: Action["type"]): string => {
  switch (type) {
    case "extra":
      return "bg-green-100 text-green-800";
    case "deduction":
      return "bg-red-100 text-red-800";
    case "advance":
      return "bg-orange-100 text-orange-800";
    case "cover":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getActionIcon = (type: Action["type"]): string => {
  switch (type) {
    case "extra":
      return "🟢";
    case "deduction":
      return "🔴";
    case "advance":
      return "🟠";
    case "cover":
      return "🔵";
    default:
      return "⚪";
  }
};

// مكون تسجيل شركة واحدة
function CompanyRegister({
  companyName,
  month,
  disabled = false,
}: {
  companyName: string;
  month: number;
  disabled?: boolean;
}) {
  const year = new Date().getFullYear();
  const daysInMonth = new Date(year, month, 0).getDate();

  const weekDays = [
    "الأحد",
    "الاثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
    "السبت",
  ];

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverLine, setNewDriverLine] = useState("");
  const [popup, setPopup] = useState<PopupData>(null);

  const driverIdCounter = useRef(0);

  const createDefaultDaysData = (): DayData[] =>
    Array.from({ length: daysInMonth }, () => ({
      checkin: false,
      checkout: false,
      actions: [],
      note: "",
    }));

  const addDriver = () => {
    if (disabled) return;
    if (!newDriverName.trim() || !newDriverLine.trim()) return;
    const newDriver: Driver = {
      id: driverIdCounter.current++,
      name: newDriverName,
      line: newDriverLine,
      daysData: createDefaultDaysData(),
    };
    setDrivers([...drivers, newDriver]);
    setNewDriverName("");
    setNewDriverLine("");
  };

  const toggleCheck = (
    driverIndex: number,
    dayIndex: number,
    type: "checkin" | "checkout",
  ) => {
    if (disabled) return;
    setDrivers((prev) => {
      const updatedDrivers = prev.map((driver, idx) => {
        if (idx !== driverIndex) return driver;
        const updatedDays = driver.daysData.map((day, dIdx) => {
          if (dIdx !== dayIndex) return day;
          return { ...day, [type]: !day[type] };
        });
        return { ...driver, daysData: updatedDays };
      });
      return updatedDrivers;
    });
  };

  const openPopup = (
    driverIndex: number,
    dayIndex: number,
    type: "extra" | "deduction" | "advance" | "cover" | "note",
  ) => {
    if (disabled) return;
    if (type === "note") {
      setPopup({
        driverIndex,
        dayIndex,
        type: "note",
        noteText: drivers[driverIndex].daysData[dayIndex].note || "",
      });
      return;
    }

    setPopup({
      driverIndex,
      dayIndex,
      type,
      reason: type === "cover" ? "تغطية للمكتب" : "",
      amount: "",
    });
  };

  const saveAction = () => {
    if (disabled) return;
    if (!popup || popup.type === "note") return;
    setDrivers((prev) => {
      const updatedDrivers = prev.map((driver, idx) => {
        if (idx !== popup.driverIndex) return driver;
        const updatedDays = driver.daysData.map((day, dIdx) => {
          if (dIdx !== popup.dayIndex) return day;
          const newAction: Action = {
            type: popup.type,
            reason: popup.reason,
            amount: Number(popup.amount) || 0,
          };
          const updatedActions = [...day.actions, newAction];
          return { ...day, actions: updatedActions };
        });
        return { ...driver, daysData: updatedDays };
      });
      return updatedDrivers;
    });
    setPopup(null);
  };

  const saveNote = () => {
    if (disabled) return;
    if (!popup || popup.type !== "note") return;
    setDrivers((prev) => {
      const updatedDrivers = prev.map((driver, idx) => {
        if (idx !== popup.driverIndex) return driver;
        const updatedDays = driver.daysData.map((day, dIdx) => {
          if (dIdx !== popup.dayIndex) return day;
          return { ...day, note: popup.noteText || "" };
        });
        return { ...driver, daysData: updatedDays };
      });
      return updatedDrivers;
    });
    setPopup(null);
  };

  const grandTotals = useMemo(() => {
    let totalDays = 0;
    let totalMoney = 0;
    drivers.forEach((driver) => {
      const driverTotals = calculateDriverTotals(driver.daysData);
      totalDays += parseFloat(driverTotals.totalDays);
      totalMoney += driverTotals.totalMoney;
    });
    return { totalDays: totalDays.toFixed(1), totalMoney };
  }, [drivers]);

  const removeDriver = (driverIndex: number) => {
    if (disabled) return;
    setDrivers((prev) => prev.filter((_, i) => i !== driverIndex));
  };

  return (
    <div className="p-6 font-sans bg-gray-50" dir="rtl">
      <h3 className="text-xl font-bold text-gray-800 mb-4">
        {companyName} - شهر {month}
        {disabled && (
          <span className="mr-3 text-sm bg-gray-200 text-gray-600 px-2 py-1 rounded">
            (عرض فقط)
          </span>
        )}
      </h3>

      {/* شريط الإجماليات */}
      <div className="bg-white p-3 rounded-xl shadow-sm mb-6 flex gap-6 font-semibold text-gray-800">
        <span>إجمالي الأيام: {grandTotals.totalDays}</span>
        <span>صافي المبلغ: {grandTotals.totalMoney} ج</span>
      </div>

      {/* نموذج إضافة سائق جديد */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="اسم السائق"
          value={newDriverName}
          onChange={(e) => setNewDriverName(e.target.value)}
          disabled={disabled}
          className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        <input
          type="text"
          placeholder="اسم الخط"
          value={newDriverLine}
          onChange={(e) => setNewDriverLine(e.target.value)}
          disabled={disabled}
          className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        <button
          onClick={addDriver}
          disabled={disabled}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold text-sm shadow-sm hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          إضافة سائق
        </button>
      </div>

      {/* الجدول */}
      <div className="overflow-x-auto rounded-xl shadow-sm">
        <table className="w-full border-collapse bg-white min-w-[1400px]">
          <thead>
            <tr>
              <th className="border border-gray-200 p-3 bg-gray-100 text-gray-700 font-semibold text-sm">
                م
              </th>
              <th className="border border-gray-200 p-3 bg-gray-100 text-gray-700 font-semibold text-sm">
                اسم السائق
              </th>
              <th className="border border-gray-200 p-3 bg-gray-100 text-gray-700 font-semibold text-sm">
                اسم الخط
              </th>
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dayName =
                  weekDays[new Date(year, month - 1, day).getDay()];
                return (
                  <th
                    key={i}
                    className="border border-gray-200 p-2 bg-gray-50 min-w-[110px] text-gray-700 text-sm"
                  >
                    <div>{day}</div>
                    <div className="text-xs">{dayName}</div>
                  </th>
                );
              })}
              <th className="border border-gray-200 p-3 bg-gray-100 text-gray-700 font-semibold text-sm">
                إجمالي السائق
              </th>
              <th className="border border-gray-200 p-3 bg-gray-100 text-gray-700 font-semibold text-sm">
                حذف
              </th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver, driverIndex) => {
              const driverTotals = calculateDriverTotals(driver.daysData);
              return (
                <tr key={driver.id}>
                  <td className="border border-gray-200 p-2 align-top bg-white">
                    {driverIndex + 1}
                  </td>
                  <td className="border border-gray-200 p-2 align-top bg-white">
                    {driver.name}
                  </td>
                  <td className="border border-gray-200 p-2 align-top bg-white">
                    {driver.line}
                  </td>

                  {driver.daysData.map((day, dayIndex) => (
                    <td
                      key={dayIndex}
                      className="border border-gray-200 p-2 align-top bg-white"
                    >
                      <div className="flex flex-col gap-1.5">
                        {/* أزرار الحضور والانصراف */}
                        <button
                          className={`border-none text-white py-1 px-0 rounded text-xs font-medium transition-opacity ${
                            day.checkin ? "bg-green-600" : "bg-red-600"
                          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                          onClick={() =>
                            toggleCheck(driverIndex, dayIndex, "checkin")
                          }
                          disabled={disabled}
                        >
                          ذهاب
                        </button>
                        <button
                          className={`border-none text-white py-1 px-0 rounded text-xs font-medium transition-opacity ${
                            day.checkout ? "bg-green-600" : "bg-red-600"
                          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                          onClick={() =>
                            toggleCheck(driverIndex, dayIndex, "checkout")
                          }
                          disabled={disabled}
                        >
                          عودة
                        </button>

                        {/* أزرار الإجراءات */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          <button
                            className={`border-none bg-blue-500 text-white px-2 py-0.5 rounded text-xs font-medium flex-1 ${
                              disabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() =>
                              openPopup(driverIndex, dayIndex, "extra")
                            }
                            disabled={disabled}
                          >
                            إضافي
                          </button>
                          <button
                            className={`border-none bg-blue-500 text-white px-2 py-0.5 rounded text-xs font-medium flex-1 ${
                              disabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() =>
                              openPopup(driverIndex, dayIndex, "deduction")
                            }
                            disabled={disabled}
                          >
                            خصم
                          </button>
                          <button
                            className={`border-none bg-blue-500 text-white px-2 py-0.5 rounded text-xs font-medium flex-1 ${
                              disabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() =>
                              openPopup(driverIndex, dayIndex, "advance")
                            }
                            disabled={disabled}
                          >
                            سلفة
                          </button>
                          <button
                            className={`border-none bg-blue-500 text-white px-2 py-0.5 rounded text-xs font-medium flex-1 ${
                              disabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() =>
                              openPopup(driverIndex, dayIndex, "cover")
                            }
                            disabled={disabled}
                          >
                            تغطية
                          </button>
                          <button
                            className={`border-none bg-gray-400 text-white px-2 py-0.5 rounded text-xs font-medium flex-1 ${
                              disabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() =>
                              openPopup(driverIndex, dayIndex, "note")
                            }
                            disabled={disabled}
                          >
                            📝 ملاحظة
                          </button>
                        </div>

                        {/* عرض الإجراءات المسجلة */}
                        {day.actions.map((a, i) => (
                          <div
                            key={i}
                            className={`text-xs px-1.5 py-1 rounded mt-0.5 ${getActionStyle(a.type)}`}
                          >
                            {getActionIcon(a.type)}{" "}
                            {a.type === "extra" && "إضافي: "}
                            {a.type === "deduction" && "خصم: "}
                            {a.type === "advance" && "سلفة: "}
                            {a.type === "cover" && "تغطية: "}
                            {a.reason}
                            {a.amount > 0 && ` (${a.amount} ج)`}
                          </div>
                        ))}

                        {/* عرض الملاحظة إن وجدت */}
                        {day.note && (
                          <div className="text-xs px-1.5 py-1 rounded mt-0.5 bg-gray-100 text-gray-700">
                            📌 ملاحظة: {day.note}
                          </div>
                        )}

                        {/* قيمة اليوم */}
                        <div className="text-xs font-bold text-gray-800 mt-1">
                          اليوم = {calculateDayValue(day)}
                        </div>
                      </div>
                    </td>
                  ))}

                  {/* عمود إجمالي السائق */}
                  <td className="border border-gray-200 p-2 align-top bg-white">
                    <div className="flex flex-col gap-1 text-sm font-semibold text-gray-800">
                      <div>أيام: {driverTotals.totalDays}</div>
                      <div>صافي: {driverTotals.totalMoney} ج</div>
                    </div>
                  </td>

                  {/* زر حذف السائق */}
                  <td className="border border-gray-200 p-2 align-top bg-white">
                    <button
                      onClick={() => removeDriver(driverIndex)}
                      disabled={disabled}
                      className={`border-none bg-red-500 text-white px-3 py-1 rounded text-xs font-medium ${
                        disabled ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={3}
                className="border border-gray-200 p-3 bg-gray-100 font-semibold text-gray-700 text-center"
              >
                الإجمالي العام
              </td>
              {Array.from({ length: daysInMonth }, (_, i) => (
                <td
                  key={i}
                  className="border border-gray-200 p-3 bg-gray-100"
                ></td>
              ))}
              <td className="border border-gray-200 p-3 bg-gray-100">
                <div className="flex flex-col gap-1 text-sm font-semibold text-gray-800">
                  <div>أيام: {grandTotals.totalDays}</div>
                  <div>صافي: {grandTotals.totalMoney} ج</div>
                </div>
              </td>
              <td className="border border-gray-200 p-3 bg-gray-100"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* النوافذ المنبثقة */}
      {!disabled && popup?.type === "note" && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center backdrop-blur-sm z-50">
          <div className="bg-white p-6 rounded-2xl w-80 shadow-2xl">
            <h4 className="text-lg font-bold text-gray-800 mb-4">
              إضافة ملاحظة
            </h4>
            <textarea
              placeholder="اكتب ملاحظتك هنا..."
              value={popup.noteText}
              onChange={(e) => setPopup({ ...popup, noteText: e.target.value })}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm mb-3 min-h-[80px] resize-y"
            />
            <div className="flex gap-2.5">
              <button
                onClick={saveNote}
                className="flex-1 py-2.5 bg-emerald-500 text-white rounded-lg font-semibold cursor-pointer"
              >
                حفظ
              </button>
              <button
                onClick={() => setPopup(null)}
                className="flex-1 py-2.5 bg-rose-500 text-white rounded-lg font-semibold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {!disabled && popup && popup.type !== "note" && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center backdrop-blur-sm z-50">
          <div className="bg-white p-6 rounded-2xl w-80 shadow-2xl">
            <h4 className="text-lg font-bold text-gray-800 mb-4">
              إضافة عملية
            </h4>
            <input
              placeholder="السبب"
              value={popup.reason}
              disabled={popup.type === "cover"}
              onChange={(e) => setPopup({ ...popup, reason: e.target.value })}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm mb-3"
            />
            <input
              placeholder="المبلغ"
              type="number"
              value={popup.amount}
              onChange={(e) => setPopup({ ...popup, amount: e.target.value })}
              className="w-full p-2.5 border border-gray-300 rounded-lg text-sm mb-3"
            />
            <div className="flex gap-2.5">
              <button
                onClick={saveAction}
                className="flex-1 py-2.5 bg-emerald-500 text-white rounded-lg font-semibold cursor-pointer"
              >
                حفظ
              </button>
              <button
                onClick={() => setPopup(null)}
                className="flex-1 py-2.5 bg-rose-500 text-white rounded-lg font-semibold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// الصفحة الرئيسية
export default function CompaniesPage() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filterActive, setFilterActive] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axios.get<{ companies: Company[] }>(
          `${process.env.NEXT_PUBLIC_API}/api/companies/get-companies`,
        );
        // نستخدم القيم كما هي قادمة من API (isActive من قاعدة البيانات)
        setCompanies(response.data.companies);
      } catch (error) {
        console.error(error);
      }
    };
    fetchCompanies();
  }, []);

  const toggleCompanyActive = async (
    companyId: string,
    currentActive: boolean,
  ) => {
    try {
      // نرسل التحديث إلى الخادم
      await axios.put(
        `${process.env.NEXT_PUBLIC_API}/api/companies/update-company/${companyId}`,
        {
          isActive: !currentActive,
        },
      );
      // بعد نجاح الطلب، نحدث الحالة محلياً
      setCompanies((prev) =>
        prev.map((company) =>
          company._id === companyId
            ? { ...company, isActive: !currentActive }
            : company,
        ),
      );
      console.log(companies);
    } catch (error) {
      console.error("فشل تحديث حالة الشركة", error);
    }
  };

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        company.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.NameEN?.toLowerCase() || "").includes(
          searchTerm.toLowerCase(),
        );
      if (!matchesSearch) return false;

      if (filterActive === "active") return company.isActive === true;
      if (filterActive === "inactive") return company.isActive === false;
      return true;
    });
  }, [companies, filterActive, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <FaBuilding className="text-blue-600" />
          سجل حضور الشركات
        </h1>
        <p className="text-gray-600 mb-6">
          اضغط على اسم الشركة لعرض جدول الحضور والانصراف
        </p>

        {/* شريط الفلاتر */}
        <div className="mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="font-medium text-gray-700">الشهر:</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  شهر {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="font-medium text-gray-700">الحالة:</label>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-4 py-2 bg-white"
            >
              <option value="all">الكل</option>
              <option value="active">نشط</option>
              <option value="inactive">غير نشط</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="بحث باسم الشركة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* قائمة الشركات */}
        <div className="space-y-4">
          {filteredCompanies.map((company) => (
            <details
              key={company._id}
              className={`bg-white rounded-xl shadow-sm border border-gray-200 open:shadow-lg transition-all ${
                !company.isActive ? "opacity-50 grayscale" : ""
              }`}
            >
              <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                <div className="flex items-center gap-3">
                  <FaBuilding className="text-blue-500" />
                  <div>
                    <span className="font-bold text-gray-800">
                      {company.Name}
                    </span>
                    {company.NameEN && (
                      <span className="text-sm text-gray-500 mr-2">
                        ({company.NameEN})
                      </span>
                    )}
                    <span
                      className={`mr-3 text-xs px-2 py-0.5 rounded ${
                        company.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {company.isActive ? "نشط" : "غير نشط"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      toggleCompanyActive(company._id, company.isActive);
                    }}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      company.isActive
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {company.isActive ? <FaToggleOn /> : <FaToggleOff />}
                    {company.isActive ? "إلغاء التفعيل" : "تفعيل"}
                  </button>
                  <FaChevronDown className="text-gray-400 transition-transform duration-200 group-open:rotate-180" />
                </div>
              </summary>

              <div className="border-t border-gray-100">
                <CompanyRegister
                  companyName={company.Name}
                  month={selectedMonth}
                  disabled={!company.isActive}
                />
              </div>
            </details>
          ))}

          {filteredCompanies.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              لا توجد شركات تطابق معايير البحث
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
