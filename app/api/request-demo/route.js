import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { convex } from '@/lib/convex'
import { api } from '@/convex/_generated/api'

export async function POST(request) {
  try {
    const { name, companyName, contactNumber, email, message } = await request.json()

    // Persist the lead in Convex (non-fatal if it fails).
    try {
      const client = convex()
      await client.mutation(api.demoRequests.add, {
        name: String(name || ''),
        companyName: String(companyName || ''),
        contactNumber: String(contactNumber || ''),
        email: String(email || ''),
        message: String(message || ''),
      })
    } catch (e) {
      console.error('[demo] Convex write failed:', e?.message)
    }

    const recipients = [process.env.ADMIN_NOTIFY_EMAIL || 'edonderguti@gmail.com']

    // SES SMTP. SMTP_USER is an IAM access key id — never use it as a From.
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    // Verify the connection before sending
    await transporter.verify().catch((error) => {
      console.error('SMTP Connection Error:', error)
      throw new Error('Failed to establish SMTP connection')
    })

    console.log('Attempting to send demo request emails...')

    // FROM must be a verified SES identity. SMTP_FROM_EMAIL holds that;
    // SMTP_USER is the IAM access-key id and is NOT a valid email.
    const fromAddress = process.env.SMTP_FROM_EMAIL
    if (!fromAddress) {
      return NextResponse.json(
        { error: 'SMTP_FROM_EMAIL not configured — set a verified SES identity.' },
        { status: 500 },
      )
    }

    const results = {
      successful: [],
      failed: [],
    }

    await Promise.all(
      recipients.map(async (recipient) => {
        try {
          const info = await transporter.sendMail({
            from: fromAddress,
            to: recipient,
            subject: `aivalanche: New Demo Request from ${name} at ${companyName}`,
            text: `
Demo Request Details:
-------------------
Name: ${name}
Company: ${companyName}
Contact Number: ${contactNumber}
Email: ${email}
Message: ${message}
      `,
            html: `
        <h2>New Demo Request</h2>
        <h3>Contact Information:</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Company:</strong> ${companyName}</p>
        <p><strong>Contact Number:</strong> ${contactNumber}</p>
        <p><strong>Email:</strong> ${email}</p>
        
        <h3>Message:</h3>
        <p>${message}</p>
      `,
            replyTo: email,
          })

          console.log(`Demo request email sent successfully to ${recipient}:`, info)
          results.successful.push(recipient)
        } catch (error) {
          console.error(`Failed to send demo request email to ${recipient}:`, error)
          results.failed.push({
            recipient,
            error: error.message,
          })
        }
      }),
    )

    if (results.successful.length === 0) {
      return NextResponse.json(
        {
          error: 'Failed to send demo request to all recipients',
          details: results.failed,
        },
        { status: 500 },
      )
    } else if (results.failed.length > 0) {
      return NextResponse.json({
        message: 'Demo request sent partially',
        details: {
          successful: results.successful,
          failed: results.failed,
        },
      })
    } else {
      return NextResponse.json({
        message: 'Demo request sent successfully to all recipients',
        recipients: results.successful,
      })
    }
  } catch (error) {
    console.error('Critical error:', {
      name: error.name,
      message: error.message,
      code: error.code,
      command: error.command,
      stack: error.stack,
    })

    return NextResponse.json(
      {
        error: 'Critical error in sending demo request',
        details: error.message,
        code: error.code,
      },
      { status: 500 },
    )
  }
}
