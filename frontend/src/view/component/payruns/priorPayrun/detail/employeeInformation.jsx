function PriorPayrunEmployeeInformation() {
  return (
    <div>
        <p className="mb-4">
        Ensure that you have added details of both current and dismissed employees you have paid this year.
        </p>
        <div className="flex gap-12 mb-8 text-gray-700">
        <div>
            <div className="text-base">Total Employees</div>
            <div className="text-2xl font-semibold mt-1">3</div>
        </div>
        <div>
            <div className="text-base">Active Employees</div>
            <div className="text-2xl font-semibold mt-1">3</div>
        </div>
        <div>
            <div className="text-base">Exited Employees</div>
            <div className="text-2xl font-semibold mt-1">0</div>
        </div>
        <button className="ml-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 self-start">
            Add Employee
        </button>
        </div>
        <table className="w-full text-left">
        <thead>
            <tr className="border-b border-gray-200">
            <th className="py-2">EMPLOYEE NAME</th>
            <th className="py-2">WORK EMAIL</th>
            <th className="py-2">EMPLOYEE STATUS</th>
            </tr>
        </thead>
        <tbody>
            <tr className="border-b border-gray-100">
            <td className="py-2">Mubeen</td>
            <td className="py-2">mubeenbus@gmail.com</td>
            <td className="py-2 text-green-600">Active</td>
            </tr>
            <tr className="border-b border-gray-100">
            <td className="py-2">Ijlal</td>
            <td className="py-2">aalijlal.ganteng@gmail.com</td>
            <td className="py-2 text-green-600">Active</td>
            </tr>
            <tr>
            <td className="py-2">Vabik</td>
            <td className="py-2">vabikkhann@gmail.com</td>
            <td className="py-2 text-green-600">Active</td>
            </tr>
        </tbody>
        </table>
    </div>
  );
}

export default PriorPayrunEmployeeInformation;
