import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, email, zip, service, date, time, address, notes } = body

    if (!name || !phone || !email || !service || !date || !address) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Save to Supabase
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .insert({
        customer_name: name,
        phone,
        email,
        zip_code: zip,
        service,
        pickup_date: date,
        pickup_time: time,
        address,
        notes: notes || '',
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: 'Failed to save booking' }, { status: 500 })
    }

    // Send SMS if Twilio is configured
    if (
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_ACCOUNT_SID !== 'ACplaceholder' &&
      process.env.TWILIO_AUTH_TOKEN !== 'placeholder'
    ) {
      try {
        const { sendBookingConfirmationSMS } = await import('@/lib/twilio')
        await sendBookingConfirmationSMS(phone, name, service, date, time)
      } catch (smsErr) {
        console.error('SMS failed (non-fatal):', smsErr)
      }
    }

    return NextResponse.json({ success: true, bookingId: data.id })
  } catch (err) {
    console.error('Booking error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-admin-secret')
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    return NextResponse.json({ bookings: data })
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}
