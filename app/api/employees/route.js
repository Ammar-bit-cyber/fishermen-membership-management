import { connectDB } from "@/lib/mongodb";
import Employee from "@/model/employee";

export async function POST(req) {
  try {
    await connectDB();
    const data = await req.json();
    
    if (!data.nameOfMember || !data.identityCardNo) {
      return Response.json({ 
        success: false, 
        error: "Name of Member and Identity Card No. are required fields." 
      }, { status: 400 });
    }

    const employee = new Employee(data);
    await employee.save();
    return Response.json({ success: true, employee }, { status: 201 });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();
    const employees = await Employee.find({}).sort({ createdAt: -1 }).lean();
    const plainEmployees = employees.map(emp => ({
      ...emp,
      _id: emp._id.toString(),
      dateOfMembership: emp.dateOfMembership,
      dateOfRenewal: emp.dateOfRenewal,
      createdAt: emp.createdAt,
      updatedAt: emp.updatedAt,
    }));
    return Response.json({ success: true, employees: plainEmployees });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
