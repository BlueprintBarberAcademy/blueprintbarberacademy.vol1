import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';
import nodemailer from 'nodemailer';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10' as any,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      
      const email = session.customer_email;
      const metadata = session.metadata;

      console.log('✅ Payment successful for:', email);
      
      if (email && metadata) {
        // Save to Supabase DB
        const { error } = await supabaseAdmin
          .from('users')
          .insert([
            {
              email: email,
              first_name: metadata.firstName,
              last_name: metadata.lastName,
              plan: metadata.planId,
              referral: metadata.referral,
              country: metadata.country,
              address: metadata.address || null,
              postal_code: metadata.postalCode || null,
              city: metadata.city || null,
              tax_id: metadata.taxId || null,
              company_name: metadata.companyName || null,
              has_access: true,
            }
          ]);

        if (error) {
          console.error('❌ Error inserting user to DB:', error.message);
        } else {
          console.log('✅ Successfully saved user to Supabase DB');
          
          // Send Welcome Email
          try {
            const transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD,
              },
            });

            const mailOptions = {
              from: `"Blueprint Academy" <${process.env.EMAIL_USER}>`,
              to: email,
              subject: 'Welcome to Blueprint Barber Academy! 💈 Your Materials',
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; line-height: 1.6; padding: 20px; background-color: #ffffff;">
                  <h1 style="color: #111111; font-size: 24px; font-weight: bold; border-bottom: 2px solid #111111; padding-bottom: 12px; margin-bottom: 24px; text-transform: uppercase; letter-spacing: -0.5px;">
                    Welcome to “Blueprint” Barber Academy, ${metadata.firstName}!
                  </h1>
                  
                  <p style="font-size: 16px; font-weight: bold; margin-bottom: 20px;">
                    What you have accessed is not a course —<br/>
                    it is a controlled environment of precision, discipline, and identity building.
                  </p>
                  
                  <div style="background-color: #f8f9fa; padding: 24px; border-radius: 8px; margin: 28px 0; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="margin-top: 0; color: #111111; font-size: 18px; font-weight: bold; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.5px;">
                      💈 Links to education materials:
                    </h3>
                    <ul style="line-height: 1.8; list-style-type: none; padding-left: 0; margin: 0; font-size: 15px;">
                      <li style="margin-bottom: 12px;">
                        📖 <strong>Text Manual:</strong>&nbsp;
                        <a href="https://docs.google.com/document/d/171qTZBwm2XBPP71lWOJjiq3Wvvd4hWVdOrznI2GR0Qw/edit?usp=drivesdk" style="color: #0066cc; text-decoration: underline; font-weight: bold;">
                          Open Google Document
                        </a>
                      </li>
                      <li>
                        🎥 <strong>Video course:</strong>&nbsp;
                        <a href="https://youtube.com/playlist?list=PLOVt1TUNHIUaW2ZKYReED7nOZMjsRCi_4&si=xpBtMVnRbq7XJtqS" style="color: #0066cc; text-decoration: underline; font-weight: bold;">
                          Open YouTube Playlist
                        </a>
                      </li>
                    </ul>
                  </div>

                  <p style="font-size: 15px; margin-bottom: 16px;">
                    This academy does not operate on volume.<br/>
                    We build a limited number of professionals whose work speaks before they do.
                  </p>

                  <p style="font-size: 15px; margin-bottom: 20px; font-weight: 500;">
                    📩 You will be guided, challenged, and refined —<br/>
                    until your work reflects the level you’ve chosen to enter.
                  </p>

                  <p style="font-size: 15px; font-weight: bold; color: #d92b3a; margin-bottom: 28px;">
                    Master barber from Blueprint Academy will contact you soon!
                  </p>

                  <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 28px 0;" />

                  <p style="color: #666666; font-size: 12px; line-height: 1.5; margin-bottom: 24px; font-style: italic;">
                    <strong>Privacy policy:</strong> transferring links to third parties, soon as they are not members of academy, without the consent of the academy is strictly prohibited, all activity is checked, this threatens with a life ban. Using materials in the training process is encouraged, if of course you mentioned our academy.
                  </p>

                  <p style="font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
                    Regards,<br/>
                    <strong>Mykyta V. aka Dr.Frankenstein</strong><br/>
                    <span style="font-size: 12px; color: #888888;">“Blueprint” Barber Manual &copy; 2026</span>
                  </p>

                  <div style="margin-top: 30px; text-align: left;">
                    <img src="${process.env.NEXT_PUBLIC_BASE_URL}/logo.png" alt="Blueprint Logo" style="width: 80px; height: auto; display: block; border: 0;" />
                  </div>
                </div>
              `
            };

            await transporter.sendMail(mailOptions);
            console.log('✅ Welcome email sent successfully to:', email);
          } catch (mailError) {
            console.error('❌ Error sending welcome email:', mailError);
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
