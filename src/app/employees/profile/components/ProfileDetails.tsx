import { FaUser, FaIdCard, FaCalendar } from "react-icons/fa";

type Employee = {
  FullName: string;
  EmployeeCode: number;
  AnnualLeave?: number;
};

export default function ProfileDetails({ employee }: { employee: Employee }) {
  return (
    <div className="w-full p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* الاسم */}
        <div className="flex items-center gap-4 rounded-xl bg-white shadow-md p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-blue-600">
            <FaUser className="text-white text-xl" />
          </div>
          <div>
            <p className="text-sm text-gray-500">اسم الموظف</p>
            <p className="text-lg font-semibold text-gray-800">
              {employee.FullName}
            </p>
          </div>
        </div>

        {/* رقم الموظف */}
        <div className="flex items-center gap-4 rounded-xl bg-white shadow-md p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gray-700">
            <FaIdCard className="text-white text-xl" />
          </div>
          <div>
            <p className="text-sm text-gray-500">رقم الموظف</p>
            <p className="text-lg font-semibold text-gray-800">
              {employee.EmployeeCode}
            </p>
          </div>
        </div>

        {/* رصيد الاجازات */}
        <div className="flex items-center gap-4 rounded-xl bg-white shadow-md p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-600">
            <FaCalendar className="text-white text-xl" />
          </div>
          <div>
            <p className="text-sm text-gray-500">رصيد الإجازات</p>
            <p className="text-lg font-semibold text-gray-800">
              {employee.AnnualLeave ?? 0} يوم
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
