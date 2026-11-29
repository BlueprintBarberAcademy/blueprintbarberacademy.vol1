import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase';
import nodemailer from 'nodemailer';
import { paidPlans } from '@/lib/plans';
import type { PaidPlanId } from '@/lib/plans';

type EmailResource = {
  label: string;
  url: string;
};

const emailMaterialsByPlan: Record<PaidPlanId, { name: string; resources: EmailResource[] }> = {
  member: {
    name: 'Member Access',
    resources: [
      {
        label: 'Member Text Manual / Episode 0',
        url: 'https://docs.google.com/document/d/1BnAnecASEpUqoPe2_CyK72Eo_O3U1wugE1-KwODAgIo/edit?tab=t.0',
      },
      {
        label: 'Member YouTube Playlist',
        url: 'https://youtube.com/playlist?list=PLOVt1TUNHIUaW2ZKYReED7nOZMjsRCi_4',
      },
    ],
  },
  ambassador: {
    name: 'Ambassador Access',
    resources: [
      {
        label: 'Ambassador Text Manual',
        url: 'https://docs.google.com/document/d/171qTZBwm2XBPP71lWOJjiq3Wvvd4hWVdOrznI2GR0Qw/edit?tab=t.0',
      },
      {
        label: 'Ambassador YouTube Playlist',
        url: 'https://youtube.com/playlist?list=PLa4IpcQifb2I',
      },
    ],
  },
  video: {
    name: 'Video Access',
    resources: [
      {
        label: 'Video Access YouTube Playlist',
        url: 'https://youtube.com/playlist?list=PLCHa82AngyA0',
      },
    ],
  },
  manual: {
    name: 'Manual Access',
    resources: [
      {
        label: 'Member Text Manual',
        url: 'https://docs.google.com/document/d/1BnAnecASEpUqoPe2_CyK72Eo_O3U1wugE1-KwODAgIo/edit?tab=t.0',
      },
    ],
  },
  haircut: {
    name: 'Haircut Access',
    resources: [
      {
        label: 'Haircut Text Manual',
        url: 'https://docs.google.com/document/d/1j4GZePKMeG56GUjXJL8v4MMZ1Wxuk8jM0bEt0VEI3yY/edit?tab=t.0',
      },
      {
        label: 'Haircut YouTube Playlist',
        url: 'https://youtube.com/playlist?list=PLO33Y_h5dopY',
      },
    ],
  },
  'shave-beard': {
    name: 'Shave/Beard Access',
    resources: [
      {
        label: 'Shave/Beard Text Manual',
        url: 'https://docs.google.com/document/d/1VWeXdndvPHaS7GhAgBb98dLcitLJZiV58ipn7yzn2Aw/edit?tab=t.0',
      },
      {
        label: 'Shave/Beard YouTube Playlist',
        url: 'https://youtube.com/playlist?list=PLcHW95XMa8gI',
      },
    ],
  },
};

function isPaidPlanId(planId: string): planId is PaidPlanId {
  return paidPlans.some((plan) => plan.id === planId);
}

function getEmailPlanId(planId?: string): PaidPlanId | undefined {
  if (planId === 'advance') return 'member';
  return planId && isPaidPlanId(planId) ? planId : undefined;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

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
          
          const emailPlanId = getEmailPlanId(metadata.planId);
          if (!emailPlanId) {
            console.error('❌ Cannot send education materials for unsupported plan:', metadata.planId);
          } else {
            const emailPlan = emailMaterialsByPlan[emailPlanId];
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
                subject: `Welcome to Blueprint Barber Academy — ${emailPlan.name} Materials`,
                html: `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; line-height: 1.6; padding: 20px; background-color: #ffffff;">
                    <h1 style="color: #111111; font-size: 24px; font-weight: bold; border-bottom: 2px solid #111111; padding-bottom: 12px; margin-bottom: 24px; text-transform: uppercase; letter-spacing: -0.5px;">
                      Welcome to “Blueprint” Barber Academy, ${escapeHtml(metadata.firstName || 'there')}!
                    </h1>

                    <p style="font-size: 15px; margin-bottom: 20px; background-color: #f8f9fa; padding: 16px; border-left: 4px solid #d92b3a;">
                      <strong>Before you begin:</strong> You need a Google Account, the Google Docs app, and the YouTube app to access your study materials. Please install the apps and sign in to your Google Account.
                    </p>

                    <p style="font-size: 16px; font-weight: bold; margin-bottom: 20px;">
                      What you have accessed is not a course —<br/>
                      it is a controlled environment of precision, discipline, and identity building.
                    </p>

                    <div style="background-color: #f8f9fa; padding: 24px; border-radius: 8px; margin: 28px 0; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                      <h3 style="margin-top: 0; color: #111111; font-size: 18px; font-weight: bold; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.5px;">
                        💈 Your ${emailPlan.name} materials:
                      </h3>
                      <ul style="line-height: 1.8; list-style-type: none; padding-left: 0; margin: 0; font-size: 15px;">
                        ${emailPlan.resources.map((resource) => `
                          <li style="margin-bottom: 12px;">
                            <strong>${resource.label}:</strong>&nbsp;
                            <a href="${resource.url}" style="color: #0066cc; text-decoration: underline; font-weight: bold;">
                              Open material
                            </a>
                          </li>
                        `).join('')}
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
                `,
              };

              await transporter.sendMail(mailOptions);
              console.log(`✅ ${emailPlan.name} welcome email sent successfully to:`, email);
            } catch (mailError) {
              console.error('❌ Error sending welcome email:', mailError);
            }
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
