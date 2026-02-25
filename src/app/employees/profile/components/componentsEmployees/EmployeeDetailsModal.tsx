"use client";

import { useRef, useEffect } from "react";

interface Employee {
  PersonalInformation?: {
    FullName?: string;
    NationalIDNumber?: string;
    DateOfBirth?: string;
    Gender?: string;
    Nationality?: string;
    Religion?: string;
    MaritalStatus?: string;
  };
  Address?: {
    Governorate?: string;
    Area?: string;
    DetailedAddress?: string;
    PhoneNumbers?: string[];
  };
  EducationalQualifications?: {
    Qualification?: string;
    Specialization?: string;
    University?: string;
    GraduationYear?: string;
  };
  JobInformation?: {
    EmployeeCode?: string;
    Department?: string;
    JobTitle?: string;
    WorkLocation?: string;
    HiringDate?: string;
    EmploymentStatus?: string;
    DirectManagers?: string[];
  };
  WorkSchedule?: {
    StartTime?: string;
    EndTime?: string;
    TimeOff?: string[];
    SickLeave?: string;
    AnnualLeave?: string;
  };
  Accounts?: {
    SocialInsuranceNumber?: string;
    AccountHolderName?: string;
    BankName?: string;
    BankAccountNumber?: string;
    Salary?: string;
  };
  Contacts?: {
    Relationship?: string;
    PersonName?: string;
    PhoneNumber?: string;
    Address?: string;
  };
  Account?: {
    email?: string;
  };
  updatedAt?: { $date: string };
}

interface EmployeeDetailsModalProps {
  employee: Employee;
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function EmployeeDetailsModal({
  employee,
  isOpen,
  onClose,
  activeTab,
  onTabChange,
}: EmployeeDetailsModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 sm:p-6 z-50 backdrop-blur-sm">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl w-full sm:w-[95%] md:w-[980px] h-[90vh] sm:h-[85vh] md:h-[80vh] max-w-full overflow-hidden flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-linear-to-br from-blue-50 to-blue-100 rounded-full flex items-center justify-center"></div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                {employee.PersonalInformation?.FullName || "غير متوفر"}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs sm:text-sm font-medium truncate max-w-[140px] sm:max-w-[220px]">
                  {employee.JobInformation?.JobTitle || "غير محدد"}
                </span>
                <span className="px-2 sm:px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs sm:text-sm font-medium truncate max-w-[120px] sm:max-w-[160px]">
                  {employee.JobInformation?.Department || "غير محدد"}
                </span>
                <span className="px-2 sm:px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs sm:text-sm font-medium truncate max-w-[100px] sm:max-w-[140px]">
                  {employee.JobInformation?.EmployeeCode || "غير محدد"}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors self-end sm:self-center"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-4 sm:px-6 overflow-x-auto">
          <div className="flex space-x-4 sm:space-x-6 min-w-max sm:min-w-0">
            {[
              { id: "personal", label: "المعلومات الشخصية" },
              { id: "job", label: "المعلومات الوظيفية" },
              { id: "contact", label: "جهات الاتصال" },
              { id: "education", label: "المؤهلات" },
              { id: "financial", label: "المعلومات المالية" },
              { id: "schedule", label: "جدول العمل" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`py-3 px-1 border-b-2 transition-colors whitespace-nowrap text-sm font-medium ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
          {activeTab === "personal" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  المعلومات الشخصية
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "الرقم القومي",
                      value: employee.PersonalInformation?.NationalIDNumber,
                    },
                    {
                      label: "تاريخ الميلاد",
                      value: employee.PersonalInformation?.DateOfBirth,
                    },
                    {
                      label: "الجنس",
                      value: employee.PersonalInformation?.Gender,
                    },
                    {
                      label: "الحالة الاجتماعية",
                      value: employee.PersonalInformation?.MaritalStatus,
                    },
                    {
                      label: "الجنسية",
                      value: employee.PersonalInformation?.Nationality,
                    },
                    {
                      label: "الديانة",
                      value: employee.PersonalInformation?.Religion,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  العنوان
                </h3>
                <div className="space-y-3">
                  {[
                    { label: "المحافظة", value: employee.Address?.Governorate },
                    { label: "المنطقة", value: employee.Address?.Area },
                    {
                      label: "العنوان التفصيلي",
                      value: employee.Address?.DetailedAddress,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                  <div className="pt-4 mt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">
                      أرقام الهاتف
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(employee.Address?.PhoneNumbers ?? []).length > 0 ? (
                        (employee.Address?.PhoneNumbers ?? []).map(
                          (phone, idx) => (
                            <span
                              key={idx}
                              className="px-2 sm:px-3 py-1 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm"
                            >
                              {phone}
                            </span>
                          ),
                        )
                      ) : (
                        <span className="text-gray-500 text-sm">غير متوفر</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "job" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  المعلومات الوظيفية
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "كود الموظف",
                      value: employee.JobInformation?.EmployeeCode,
                    },
                    {
                      label: "تاريخ التعيين",
                      value: employee.JobInformation?.HiringDate,
                    },
                    {
                      label: "حالة التوظيف",
                      value: employee.JobInformation?.EmploymentStatus,
                    },
                    {
                      label: "موقع العمل",
                      value: employee.JobInformation?.WorkLocation,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  الفريق والإدارة
                </h3>
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">
                    المديرون المباشرون
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(employee.JobInformation?.DirectManagers ?? []).length >
                    0 ? (
                      (employee.JobInformation?.DirectManagers ?? []).map(
                        (manager, idx) => (
                          <span
                            key={idx}
                            className="px-2 sm:px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm truncate max-w-[140px] sm:max-w-[200px]"
                          >
                            {manager}
                          </span>
                        ),
                      )
                    ) : (
                      <span className="text-gray-500 text-sm">غير محدد</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  معلومات الاتصال
                </h3>
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                    <span className="text-gray-600 text-sm sm:text-base">
                      البريد الإلكتروني
                    </span>
                    <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                      {employee.Account?.email || "غير متوفر"}
                    </span>
                  </div>
                  <div className="pt-4 mt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">
                      أرقام الهاتف
                    </h4>
                    <div className="space-y-2">
                      {(employee.Address?.PhoneNumbers ?? []).length > 0 ? (
                        (employee.Address?.PhoneNumbers ?? []).map(
                          (phone, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                            >
                              <span className="text-gray-600 text-sm sm:text-base">
                                الهاتف {idx + 1}
                              </span>
                              <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                                {phone}
                              </span>
                            </div>
                          ),
                        )
                      ) : (
                        <span className="text-gray-500 text-sm">غير متوفر</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  جهة اتصال الطوارئ
                </h3>
                <div className="space-y-3">
                  {[
                    { label: "الاسم", value: employee.Contacts?.PersonName },
                    {
                      label: "صلة القرابة",
                      value: employee.Contacts?.Relationship,
                    },
                    {
                      label: "رقم الهاتف",
                      value: employee.Contacts?.PhoneNumber,
                    },
                    { label: "العنوان", value: employee.Contacts?.Address },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "education" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5 md:col-span-1">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  المؤهلات التعليمية
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "المؤهل",
                      value: employee.EducationalQualifications?.Qualification,
                    },
                    {
                      label: "التخصص",
                      value: employee.EducationalQualifications?.Specialization,
                    },
                    {
                      label: "الجامعة",
                      value: employee.EducationalQualifications?.University,
                    },
                    {
                      label: "سنة التخرج",
                      value: employee.EducationalQualifications?.GraduationYear,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "financial" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  المعلومات البنكية
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "اسم صاحب الحساب",
                      value: employee.Accounts?.AccountHolderName,
                    },
                    { label: "اسم البنك", value: employee.Accounts?.BankName },
                    {
                      label: "رقم الحساب البنكي",
                      value: employee.Accounts?.BankAccountNumber,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  معلومات أخرى
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "رقم التأمين الاجتماعي",
                      value: employee.Accounts?.SocialInsuranceNumber,
                    },
                    {
                      label: "الراتب",
                      value: employee.Accounts?.Salary
                        ? `${employee.Accounts.Salary} جنيه`
                        : undefined,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "schedule" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  جدول العمل
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      label: "وقت البدء",
                      value: employee.WorkSchedule?.StartTime,
                    },
                    {
                      label: "وقت الانتهاء",
                      value: employee.WorkSchedule?.EndTime,
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {item.label}
                      </span>
                      <span className="font-medium text-gray-800 text-sm sm:text-base truncate">
                        {item.value || "غير متوفر"}
                      </span>
                    </div>
                  ))}
                  <div className="pt-4 mt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">
                      أيام الإجازة الأسبوعية
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(employee.WorkSchedule?.TimeOff ?? []).length > 0 ? (
                        (employee.WorkSchedule?.TimeOff ?? []).map(
                          (day, idx) => (
                            <span
                              key={idx}
                              className="px-2 sm:px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-sm"
                            >
                              {day}
                            </span>
                          ),
                        )
                      ) : (
                        <span className="text-gray-500 text-sm">غير محدد</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5">
                <h3 className="font-semibold text-lg text-gray-800 mb-4">
                  رصيد الإجازات
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-linear-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center shrink-0"></div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-green-700 truncate">
                          الإجازة السنوية
                        </p>
                        <p className="text-lg sm:text-2xl font-bold text-green-900">
                          {employee.WorkSchedule?.AnnualLeave || "0"} يوم
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-linear-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center shrink-0"></div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm text-blue-700 truncate">
                          الإجازة المرضية
                        </p>
                        <p className="text-lg sm:text-2xl font-bold text-blue-900">
                          {employee.WorkSchedule?.SickLeave || "0"} يوم
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
