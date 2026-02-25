"use client";

import { useState, useMemo, useDeferredValue, useEffect } from "react";
import FilterComponent from "./componentsEmployees/FilterComponent";
import EmployeeGridCard from "./componentsEmployees/EmployeeGridCard";
import EmployeeListItem from "./componentsEmployees/EmployeeListItem";
import EmployeeDetailsModal from "./componentsEmployees/EmployeeDetailsModal";

// تعريف الأنواع موحدة مع EmployeeDetailsModal
interface PersonalInformation {
  FullName?: string;
  NationalIDNumber?: string;
  DateOfBirth?: string;
  Gender?: string;
  Nationality?: string;
  Religion?: string;
  MaritalStatus?: string;
  PersonalPhoto?: string;
}

interface Address {
  Governorate?: string;
  Area?: string;
  DetailedAddress?: string;
  PhoneNumbers?: string[];
}

interface EducationalQualification {
  Qualification?: string;
  Specialization?: string;
  University?: string;
  GraduationYear?: string;
}

interface JobInformation {
  EmployeeCode?: string;
  Department?: string;
  JobTitle?: string;
  WorkLocation?: string;
  HiringDate?: string;
  EmploymentStatus?: string;
  DirectManagers?: string[];
}

interface WorkSchedule {
  StartTime?: string;
  EndTime?: string;
  TimeOff?: string[];
  SickLeave?: string;
  AnnualLeave?: string;
}

interface Accounts {
  SocialInsuranceNumber?: string;
  AccountHolderName?: string;
  BankName?: string;
  BankAccountNumber?: string;
  Documents?: unknown[];
  Salary?: string;
}

interface Contact {
  Relationship?: string;
  PersonName?: string;
  PhoneNumber?: string;
  Address?: string;
}

interface Account {
  email?: string;
}

export interface Employee {
  PersonalInformation?: PersonalInformation;
  Address?: Address;
  EducationalQualifications?: EducationalQualification;
  JobInformation?: JobInformation;
  WorkSchedule?: WorkSchedule;
  Accounts?: Accounts;
  Contacts?: Contact;
  Account?: Account;
}

interface EmployeesProps {
  employees: Employee[] | null | undefined;
}

export default function Employees({ employees }: EmployeesProps) {
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
  });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<string>("personal");

  // تحويل employees إلى مصفوفة آمنة
  const employeesArray = useMemo(() => {
    return Array.isArray(employees) ? employees : [];
  }, [employees]);

  // قيمة مؤجلة لتجنب التحميل المتكرر
  const deferredEmployees = useDeferredValue(employeesArray);

  // حالة التحميل: true إذا كانت البيانات المؤجلة مختلفة عن البيانات الأصلية
  const loading = employeesArray !== deferredEmployees;

  // حساب الموظفين المفلترين بناءً على deferredEmployees والفلاتر
  const filteredEmployees = useMemo(() => {
    if (!deferredEmployees.length) return [];

    let result = deferredEmployees;

    const search = (filters.search ?? "").trim().toLowerCase();
    if (search) {
      result = result.filter((emp) => {
        const code = `${emp?.JobInformation?.EmployeeCode ?? ""}`.toLowerCase();
        const name =
          `${emp?.PersonalInformation?.FullName ?? ""}`.toLowerCase();
        const nationalId =
          `${emp?.PersonalInformation?.NationalIDNumber ?? ""}`.toLowerCase();
        return (
          code.includes(search) ||
          name.includes(search) ||
          nationalId.includes(search)
        );
      });
    }

    if (filters.department) {
      const dept = filters.department.toLowerCase();
      result = result.filter((emp) =>
        `${emp?.JobInformation?.Department ?? ""}`.toLowerCase().includes(dept),
      );
    }

    if (filters.status) {
      const status = filters.status.toLowerCase();
      result = result.filter((emp) =>
        `${emp?.JobInformation?.EmploymentStatus ?? ""}`
          .toLowerCase()
          .includes(status),
      );
    }

    return result;
  }, [deferredEmployees, filters.search, filters.department, filters.status]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmployeeClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setActiveTab("personal");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setSelectedEmployee(null);
    document.body.style.overflow = "auto";
  };

  // تنظيف overflow عند إلغاء تثبيت المكون
  useEffect(() => {
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const clearFilters = () => {
    setFilters({ search: "", department: "", status: "" });
  };

  const getEmployeeKey = (emp: Employee, index: number) =>
    emp?.JobInformation?.EmployeeCode ??
    emp?.PersonalInformation?.NationalIDNumber ??
    String(index);

  const employeeStats = useMemo(() => {
    if (!employeesArray.length) return null;
    const total = employeesArray.length;
    const active = employeesArray.filter(
      (emp) =>
        `${emp?.JobInformation?.EmploymentStatus ?? ""}`
          .toLowerCase()
          .includes("active") ||
        `${emp?.JobInformation?.EmploymentStatus ?? ""}`
          .toLowerCase()
          .includes("مفعل"),
    ).length;
    const managers = employeesArray.filter(
      (emp) =>
        `${emp?.JobInformation?.JobTitle ?? ""}`
          .toLowerCase()
          .includes("manager") ||
        `${emp?.JobInformation?.JobTitle ?? ""}`.toLowerCase().includes("مدير"),
    ).length;
    return { total, active, managers };
  }, [employeesArray]);

  if (!employees) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-500">لا توجد بيانات للموظفين</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              إدارة الموظفين
            </h1>
            <p className="text-gray-600">عرض وتصفية وإدارة بيانات الموظفين</p>
          </div>
          {employeeStats && (
            <div className="flex gap-3 text-sm text-gray-700">
              <div>
                المجموع: <strong>{employeeStats.total}</strong>
              </div>
              <div>
                نشط: <strong>{employeeStats.active}</strong>
              </div>
              <div>
                مديرين: <strong>{employeeStats.managers}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      <FilterComponent
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filteredCount={filteredEmployees.length}
        totalCount={employeesArray.length}
      />

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="flex flex-col items-center space-y-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-gray-600">جاري تحميل بيانات الموظفين...</p>
          </div>
        </div>
      )}

      {!loading && (
        <>
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee, index) => (
                  <EmployeeGridCard
                    key={getEmployeeKey(employee, index)}
                    employee={employee}
                    onClick={handleEmployeeClick}
                    viewMode={viewMode}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    لا توجد نتائج
                  </h3>
                  <p className="text-gray-600 mb-4">
                    لم نتمكن من العثور على موظفين مطابقين لمعايير البحث
                  </p>
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    مسح جميع الفلاتر
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        الموظف
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        الكود
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        الإدارة
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        الأرقام الشخصية
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        حالة التوظيف
                      </th>
                      <th className="py-3 px-4 text-right text-sm font-medium text-gray-700">
                        تاريخ التعيين
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredEmployees.length > 0 ? (
                      filteredEmployees.map((employee, index) => (
                        <EmployeeListItem
                          key={getEmployeeKey(employee, index)}
                          employee={employee}
                          onClick={handleEmployeeClick}
                          viewMode={viewMode}
                        />
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-12 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <p className="text-gray-600">
                              لا توجد نتائج مطابقة للبحث
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {selectedEmployee && (
        <EmployeeDetailsModal
          employee={selectedEmployee}
          isOpen={!!selectedEmployee}
          onClose={closeModal}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      )}
    </div>
  );
}
