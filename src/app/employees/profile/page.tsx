"use client";
import axios from "axios";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import { useRouter } from "next/navigation";
import ProfileDetails from "./components/ProfileDetails";
import CompanyRules from "./components/CompanyRules";
import Employees from "./components/Employees";
import Loading from "@/Loading";
import Drivers from "./components/Driver";
import Companies from "./components/Companies";
import RegisterDays from "./components/RegisterDays";

type Employee = {
  FullName: string;
  EmployeeCode: number;
  AnnualLeave?: number;
  data?: [];
  role: string;
};

type Tab = "profile" | "rules" | "Employees" | "Drivers" | "Companies" | "RegisterDays";

export default function Profile() {
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee>();
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      router.push("/");
      return;
    }

    const response = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API}/api/employee/profile`,
          {
            headers: { accesstoken: accessToken },
          },
        );
        console.log(res.data.employee);
        setEmployee(res.data.employee);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (error.response?.data.message === "access token expired") {
            const refresh = await axios.post(
              `${process.env.NEXT_PUBLIC_API}/api/employee/refresh-token`,
              { refreshToken: localStorage.getItem("refreshToken") },
            );
            localStorage.setItem("accessToken", refresh.data.accessToken);
          } else if (error.response?.data.message === "refresh token expired") {
            localStorage.clear();
            router.push("/");
          }
        }
      } finally {
        setLoading(false); // مهما حصل، الـ loading هيتوقف
      }
    };

    response();
  }, [router]);

  return (
    <>
      {loading ? (
        <Loading /> // يظهر Loading أثناء جلب البيانات
      ) : (
        <>
          <Navbar onChangeTab={setActiveTab} role={employee?.role} />

          <main>
            {activeTab === "profile" && employee && (
              <ProfileDetails employee={employee} />
            )}
            {activeTab === "rules" && <CompanyRules />}
            {activeTab === "Drivers" && <Drivers />}
            {activeTab === "Companies" && <Companies />}
            {activeTab === "RegisterDays" && employee && <RegisterDays role={employee.role} />}
            {employee?.role === "admin" && activeTab === "Employees" && (
              <Employees employees={employee.data || []} />
            )}
          </main>
        </>
      )}
    </>
  );
}
