import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getReviewTheme, reviewTopics } from '@/lib/review-topics';

export async function GET() {
  try {
    const { data: reviews, error } = await supabaseAdmin
      .from('reviews')
      .select('id, name, review, created_at')
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error) {
      if (error.code === '42P01') {
        console.warn('⚠️ Supabase table "reviews" does not exist yet. Please run the SQL migration.');
        return NextResponse.json({ reviews: [] });
      }
      console.error('❌ Supabase error fetching reviews:', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Parse JSON reviews or leave them as plain text if they are in the old format
    const parsedReviews = (reviews || []).map((r: any) => {
      try {
        if (r.review && (r.review.trim().startsWith('{') || r.review.trim().startsWith('['))) {
          const parsed = JSON.parse(r.review);
          return {
            id: r.id,
            name: r.name,
            theme: getReviewTheme(r.name || '', parsed.theme || ''),
            rating: parsed.rating || 5,
            review: parsed.comment || '',
            month: parsed.month || '',
            year: parsed.year || '',
            created_at: r.created_at
          };
        }
      } catch (e) {
        // Fallback if parsing fails
      }
      return {
        id: r.id,
        name: r.name,
        theme: '',
        rating: 5,
        review: r.review,
        month: '',
        year: '',
        created_at: r.created_at
      };
    });

    return NextResponse.json({ reviews: parsedReviews });
  } catch (err: any) {
    console.error('❌ Reviews GET API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, review, theme, rating, month, year } = body;
    const cleanTheme = typeof theme === 'string' ? theme.trim() : '';

    if (
      typeof name !== 'string' ||
      typeof review !== 'string' ||
      !name.trim() ||
      !review.trim() ||
      !reviewTopics.some((topic) => topic === cleanTheme)
    ) {
      return NextResponse.json({ error: 'Будь ласка, заповніть усі поля.' }, { status: 400 });
    }

    const cleanEmail = email ? email.trim().toLowerCase() : '';

    // Construct the structured JSON string to store in the 'review' text column
    const reviewData = {
      theme: cleanTheme,
      rating: typeof rating === 'number' ? rating : 5,
      comment: review.trim(),
      month: month ? month.trim() : '',
      year: year ? year.trim() : ''
    };
    const reviewString = JSON.stringify(reviewData);

    // Insert review directly without checking purchase status
    const { error: insertError } = await supabaseAdmin
      .from('reviews')
      .insert([
        {
          name: name.trim(),
          email: cleanEmail,
          review: reviewString,
          is_approved: true, // Auto-approve
        }
      ]);

    if (insertError) {
      console.error('❌ Supabase error saving review:', insertError.message);
      return NextResponse.json({ error: 'Помилка при збереженні вашого відгуку.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('❌ Reviews POST API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
