import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { Issue } from '@/models/Issue';
import { getCurrentUser } from '@/lib/auth';
import { updateIssueSchema } from '@/lib/validations';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid issue ID' }, { status: 400 });
    }

    const body = await req.json();
    const parsed = updateIssueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    await connectDB();
    // Strict ownership check: _id aur userId dono match hone chahiye
    const updated = await Issue.findOneAndUpdate(
      { _id: id, userId: user.userId },
      { $set: parsed.data },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { error: 'Issue not found or access denied' },
        { status: 404 }
      );
    }

    return NextResponse.json({ issue: updated });
  } catch (error) {
    console.error('PATCH issue error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid issue ID' }, { status: 400 });
    }

    await connectDB();
    // Strict ownership check: koi doosra user delete nahi kar sakta
    const deleted = await Issue.findOneAndDelete({ _id: id, userId: user.userId });

    if (!deleted) {
      return NextResponse.json(
        { error: 'Issue not found or access denied' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Issue deleted' });
  } catch (error) {
    console.error('DELETE issue error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}