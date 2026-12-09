import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Issue } from '@/models/Issue';
import { getCurrentUser } from '@/lib/auth';
import { createIssueSchema } from '@/lib/validations';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || '';
    const priority = searchParams.get('priority') || '';

    const query: Record<string, unknown> = { userId: user.userId };

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.title = { $regex: escaped, $options: 'i' };
    }
    if (status && ['Open', 'In Progress', 'Resolved'].includes(status)) {
      query.status = status;
    }
    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      query.priority = priority;
    }

    await connectDB();
    const issues = await Issue.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ issues });
  } catch (error) {
    console.error('GET issues error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createIssueSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    await connectDB();
    const issue = await Issue.create({
      ...parsed.data,
      userId: user.userId,
    });

    return NextResponse.json({ issue }, { status: 201 });
  } catch (error) {
    console.error('POST issue error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}