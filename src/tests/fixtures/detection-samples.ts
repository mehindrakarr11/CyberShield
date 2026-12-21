// Labelled examples for measuring the detectors (precision, recall, false positives).
//
// HONEST LIMITS: every sample below was WRITTEN BY THE TEAM as a realistic example, in the
// style of the scams described in public cyber-safety advice. None is a copy of a real
// message, no phone number or link is real, and the set is small. The "development" set was
// used while the rules were being written. The "second set" was written afterwards, but it
// was written by the same people who knew the rules, and two weights were adjusted after
// its first results, so it is NOT an independent test either. Treat every number as a
// sanity check that the rules behave as intended, not as a measure of real-world accuracy.
// A real evaluation needs a larger data set collected and labelled by other people.

export interface Sample {
  text: string;
  scam: boolean;
  note?: string;
}

export const messageDevelopment: Sample[] = [
  // ---- scams, English
  {
    text: "Congratulations! You won ₹50,000. Claim your prize immediately. Click this link and enter your bank details. http://claim-prize-now.xyz/win",
    scam: true,
  },
  {
    text: "Dear customer, your SBI account will be blocked today. Update KYC now at http://sbi-kyc-update.top/login",
    scam: true,
  },
  { text: "Urgent: share your OTP to verify your account or it will be closed.", scam: true },
  {
    text: "This is the cyber crime branch. A parcel in your name contains drugs. Do not tell anyone and pay a clearance fee of ₹20,000 to avoid arrest.",
    scam: true,
  },
  {
    text: "Work from home and earn ₹5,000 per day. Guaranteed returns. Join our VIP telegram group now.",
    scam: true,
  },
  {
    text: "Your electricity will be disconnected tonight. Call this number immediately and install AnyDesk so our officer can help.",
    scam: true,
  },
  {
    text: "You have a refund pending. Approve the UPI collect request to receive the money.",
    scam: true,
  },
  {
    text: "Please send money urgently, I lost my phone and this is my new number. Don't tell anyone.",
    scam: true,
  },
  {
    text: "Your KYC has expired. Download the app from http://192.168.4.12/kyc.apk and enter your card number and CVV.",
    scam: true,
  },
  {
    text: "You are the lucky winner of the lottery. Pay a small processing fee to receive your gift.",
    scam: true,
  },
  { text: "Tell me the OTP you just received, I am calling from your bank.", scam: true },
  {
    text: "Final notice: your PAN is not updated. Update immediately at bit.ly/3xYz12 or your account will be suspended.",
    scam: true,
  },
  // ---- scams, Hindi and Kannada
  { text: "बधाई हो! आपने लॉटरी जीती है। तुरंत अपना ओटीपी शेयर करें।", scam: true },
  { text: "आपका खाता बंद हो जाएगा। केवाईसी अपडेट के लिए तुरंत कार्ड नंबर भेजें।", scam: true },
  { text: "ಅಭಿನಂದನೆ! ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ. ತಕ್ಷಣ ನಿಮ್ಮ ಒಟಿಪಿ ಕಳುಹಿಸಿ.", scam: true },
  { text: "ನಿಮ್ಮ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. ಕೆವೈಸಿ ನವೀಕರಿಸಲು ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ತಿಳಿಸಿ.", scam: true },
  // ---- genuine messages
  { text: "Hi, are we still meeting for lunch tomorrow at 1 pm?", scam: false },
  { text: "Happy birthday! Have a wonderful year ahead.", scam: false },
  {
    text: "123456 is your OTP for login to your account. Do not share this OTP with anyone. Valid for 10 minutes.",
    scam: false,
    note: "a genuine OTP message tells you NOT to share",
  },
  {
    text: "Rs 1,250.00 debited from A/c XX4821 on 12-Mar via UPI. If not you, call the number on the back of your card.",
    scam: false,
  },
  {
    text: "Your order #48213 has been shipped and will arrive on Friday. Track it in the app.",
    scam: false,
  },
  { text: "Reminder: your electricity bill of ₹842 is due on 20 March.", scam: false },
  {
    text: "The meeting is moved to 4 pm. Please bring the printed reports.",
    scam: false,
  },
  {
    text: "Your appointment with Dr. Rao is confirmed for Monday 10:30 am.",
    scam: false,
  },
  {
    text: "Mom, I will reach home by 7. Please keep dinner ready.",
    scam: false,
  },
  {
    text: "Please read the notes on https://www.vtu.ac.in before the exam.",
    scam: false,
  },
  { text: "Your train ticket PNR 4521896345 is confirmed. Happy journey.", scam: false },
  {
    text: "Your college fee payment is due. Please pay the fee at the accounts office before Friday.",
    scam: false,
  },
  {
    text: "Hi, I will send the money for the tickets tonight. Please share the booking details.",
    scam: false,
    note: "everyday wording that must not be flagged",
  },
  { text: "ಇವತ್ತು ಸಂಜೆ ಐದು ಗಂಟೆಗೆ ಮನೆಗೆ ಬನ್ನಿ.", scam: false },
  { text: "कल की बैठक सुबह दस बजे है। कृपया समय पर आएं।", scam: false },
  {
    text: "आपका ओटीपी 482913 है। इसे किसी के साथ शेयर न करें।",
    scam: false,
    note: "Hindi genuine OTP message",
  },
  {
    text: "Thank you for shopping with us. Your invoice is attached. Contact support@shop.example for help.",
    scam: false,
  },
  { text: "Congratulations on your promotion! So proud of you.", scam: false },
];

export const messageSecond: Sample[] = [
  {
    text: "Dear user your Paytm wallet KYC is pending. Verify within 24 hours at https://paytm-verify-kyc.click or wallet will be frozen.",
    scam: true,
  },
  {
    text: "Hello, I am from customs. Your gift parcel is held. Pay the customs fee of Rs 8,500 today. Do not inform anyone.",
    scam: true,
  },
  {
    text: "You won a free gift worth ₹10,000! Claim your reward now: http://free-gift-india.icu/claim",
    scam: true,
  },
  {
    text: "Your debit card has been blocked. Provide your card number and CVV to reactivate it immediately.",
    scam: true,
  },
  {
    text: "Earn ₹3,000 per day by part-time job from home. No experience needed. Reply YES.",
    scam: true,
  },
  { text: "आपका सिम बंद हो जाएगा। तुरंत आधार नंबर भेजें।", scam: true },
  { text: "ನಿಮ್ಮ ಲಾಟರಿ ಬಹುಮಾನ ಪಡೆಯಲು ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ ಪಾವತಿ ಮಾಡಿ.", scam: true },
  { text: "Good morning! Wishing you a great week ahead.", scam: false },
  {
    text: "Your Amazon order has been delivered. Rate your experience at https://www.amazon.in/your-orders",
    scam: false,
  },
  {
    text: "Dear customer, your OTP is 771204 for the transaction of Rs 499. Never share it with anyone, including bank staff.",
    scam: false,
  },
  { text: "Class test on Thursday. Syllabus: units 3 and 4. All the best!", scam: false },
  { text: "Your payment of ₹2,000 to Ravi was successful. UPI ref 4829174402.", scam: false },
  { text: "ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶ ನಾಳೆ ಪ್ರಕಟವಾಗುತ್ತದೆ.", scam: false },
  { text: "कृपया अपना बिजली बिल समय पर जमा करें, धन्यवाद।", scam: false },
];

export const urlDevelopment: Sample[] = [
  { text: "http://example-login-verify.invalid", scam: true },
  { text: "http://sbi-kyc-update.top/login", scam: true },
  { text: "https://hdfc-netbanking-secure.xyz/verify", scam: true },
  { text: "http://192.168.4.12/kyc.apk", scam: true },
  { text: "https://paytm-verify-kyc.click/update", scam: true },
  { text: "https://www.amazon.in.account-verify.work/signin", scam: true },
  { text: "https://xn--pple-43d.com/id", scam: true },
  { text: "http://secure-login@evil-site.top/bank", scam: true },
  { text: "https://paypa1-login.com/secure", scam: true },
  { text: "http://free-gift-claim-prize.icu", scam: true },
  { text: "https://www.google.com", scam: false },
  { text: "https://www.sbi.co.in/web/personal-banking", scam: false },
  { text: "https://onlinesbi.sbi", scam: false },
  { text: "https://www.amazon.in/gp/help/customer", scam: false },
  { text: "https://en.wikipedia.org/wiki/Phishing", scam: false },
  { text: "https://www.vtu.ac.in", scam: false },
  { text: "https://cybercrime.gov.in", scam: false },
  { text: "https://accounts.google.com/signin", scam: false, note: "real Google sign-in" },
  { text: "https://github.com/login", scam: false },
  { text: "https://www.irctc.co.in/nget/train-search", scam: false },
];

export const urlSecond: Sample[] = [
  { text: "http://icici-secure-update.buzz/login", scam: true },
  { text: "https://phonepe-cashback-reward.top/claim", scam: true },
  { text: "http://185.23.44.9:8080/login", scam: true },
  { text: "https://irctc-refund-verify.cyou", scam: true },
  { text: "https://www.flipkart.com", scam: false },
  { text: "https://support.microsoft.com/en-us", scam: false },
  { text: "https://www.hdfcbank.com/personal", scam: false },
  { text: "https://www.nic.in", scam: false },
  { text: "https://web.whatsapp.com", scam: false },
  { text: "https://www.axisbank.com/retail", scam: false },
];

export interface Metrics {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  precision: number;
  recall: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
}

/** Compare a yes/no verdict with the label, over a whole set. */
export function measure(samples: Sample[], flagged: (s: Sample) => boolean): Metrics {
  let tp = 0,
    fp = 0,
    tn = 0,
    fn = 0;
  for (const s of samples) {
    const f = flagged(s);
    if (s.scam && f) tp++;
    else if (s.scam) fn++;
    else if (f) fp++;
    else tn++;
  }
  const div = (a: number, b: number) => (b === 0 ? 0 : a / b);
  return {
    tp,
    fp,
    tn,
    fn,
    precision: div(tp, tp + fp),
    recall: div(tp, tp + fn),
    falsePositiveRate: div(fp, fp + tn),
    falseNegativeRate: div(fn, fn + tp),
  };
}
