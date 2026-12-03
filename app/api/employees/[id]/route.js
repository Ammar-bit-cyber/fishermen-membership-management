import { connectDB } from "@/lib/mongodb";
import Employee from "@/model/employee";
import { unlink } from "fs/promises";
import { join } from "path";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    if (!id) {
      return Response.json({ success: false, error: "Employee ID is required" }, { status: 400 });
    }
    const employee = await Employee.findById(id);
    if (!employee) {
      return Response.json({ success: false, error: "Employee not found" }, { status: 404 });
    }
    return Response.json({ success: true, employee });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await req.json();

    const existing = await Employee.findById(id);
    if (!existing) {
      return Response.json({ success: false, error: "Employee not found" }, { status: 404 });
    }

    if (data.imageurl && existing.imageurl && data.imageurl !== existing.imageurl) {
      try {
        const oldPath = join(process.cwd(), "public", existing.imageurl);
        await unlink(oldPath);
      } catch (err) {
        console.warn("Could not delete old image:", err.message);
      }
    }

    if (!data.nameOfMember) {
      return Response.json({ success: false, error: "Name of Member is required." }, { status: 400 });
    }

    Object.assign(existing, data);
    await existing.save();
    return Response.json({ success: true, employee: existing });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await req.json().catch(() => ({}));

    if (data?.imageOnly) {
      const employee = await Employee.findById(id);
      if (employee && employee.imageurl) {
        try {
          const oldPath = join(process.cwd(), "public", employee.imageurl);
          await unlink(oldPath);
        } catch (err) {
          console.warn("Could not delete old image:", err.message);
        }
      }
      return Response.json({ success: true, message: "Old image removed" });
    }

    const employee = await Employee.findByIdAndDelete(id);
    if (!employee) {
      return Response.json({ success: false, error: "Employee not found" }, { status: 404 });
    }

    if (employee.imageurl) {
      try {
        const oldPath = join(process.cwd(), "public", employee.imageurl);
        await unlink(oldPath);
      } catch (err) {
        console.warn("Could not delete employee image:", err.message);
      }
    }

    return Response.json({ success: true, message: "Employee deleted" });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
