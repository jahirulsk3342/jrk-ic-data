// JRK OTP Service — Mobile iC Checker
// Email OTP for the app's sign-up form. Codes live server-side only
// (PropertiesService, hashed), 10-minute expiry, max 5 attempts.
var EXPIRY_MS = 10 * 60 * 1000;
var MAX_ATTEMPTS = 5;

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var action = body.action;
    var email = (body.email || '').toString().trim().toLowerCase();
    if (!email || email.indexOf('@') < 1) return out({ ok: false, error: 'bad_email' });
    if (action === 'send') return sendOtp(email, cleanName(body.name));
    if (action === 'verify') return verifyOtp(email, (body.code || '').toString().trim());
    return out({ ok: false, error: 'bad_action' });
  } catch (err) {
    return out({ ok: false, error: 'server' });
  }
}

function hex(digest) {
  return digest.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function key(email) {
  return 'otp_' + hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email));
}

function hashCode(code) {
  return hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'jrk-otp:' + code));
}
function cleanName(v) {
  var s = (v === null || v === undefined) ? '' : v.toString();
  s = s.trim().replace(/\s+/g, ' ');
  if (s.length > 60) s = s.slice(0, 60).trim();
  return s;
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sendOtp(email, name) {
  var props = PropertiesService.getScriptProperties();
  var code = ('000000' + Math.floor(Math.random() * 1000000)).slice(-6);
  var rec = { h: hashCode(code), exp: Date.now() + EXPIRY_MS, att: 0 };
  props.setProperty(key(email), JSON.stringify(rec));
  var subject = 'JRK Mobile iC Checker - Your OTP Code';
  var msg = (name ? 'Hello ' + name + ',\n\n' : '') +
    'Welcome to Mobile iC Checker - identify any mobile IC in seconds by code or photo scan, with RAM, storage and package details, bills and history in one app.' +
    '\n\nYour verification code is: ' + code +
    '\n\nThis code is valid for 10 minutes. Do not share it with anyone - our team will never ask for it.' +
    '\nDidn\'t request this code? Ignore this email.' +
    '\n\nFollow us:' +
    '\nWhatsApp Channel: https://whatsapp.com/channel/0029Vb9sGFbC1FuLEB9Wtg1i' +
    '\nTelegram: https://t.me/Mobileicchecker' +
    '\nFacebook: https://www.facebook.com/mobileicchecker' +
    '\nX (Twitter): https://x.com/MobileiCChecker' +
    '\nInstagram: https://www.instagram.com/mobile.ic.checker' +
    '\n\nNeed help? Write to us at jrkmobileservice@gmail.com' +
    '\n\n- JRK Mobile iC Checker';
  var greet = name
    ? '    <div style="font-size:21px;font-weight:800;color:#4A2C14;letter-spacing:.2px;">Hello ' + escHtml(name) + ',</div>\n' +
      '    <div style="width:42px;height:4px;border-radius:2px;background:linear-gradient(90deg,#E8C766,#C99612);margin-top:7px;line-height:4px;font-size:1px;">&nbsp;</div>\n'
    : '    <div style="width:42px;height:4px;border-radius:2px;background:linear-gradient(90deg,#E8C766,#C99612);line-height:4px;font-size:1px;">&nbsp;</div>\n';
  var html = '<div style="display:none;max-height:0;overflow:hidden;">Your Mobile iC Checker verification code — valid for 10 minutes.</div>\n' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F6EEDA;font-family:\'Segoe UI\',\'Helvetica Neue\',Arial,sans-serif;">\n' +
    '<tr><td align="center" style="padding:14px 12px 18px 12px;">\n' +
    '\n' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #EAD9A8;border-radius:20px;overflow:hidden;">\n' +
    '\n' +
    '  <!-- Banner: animated bright gold poster (hosted GIF) -->\n' +
    '  <tr><td style="padding:0;line-height:0;">\n' +
    '    <img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/banner.gif" width="600" alt="Mobile iC Checker — Every Mobile IC\'s True Identity" style="display:block;width:100%;max-width:600px;height:auto;border:0;">\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Welcome opener (service gets no name, so no personalised greeting) + feature row -->\n' +
    '  <tr><td style="padding:18px 34px 0 34px;">\n' +
    greet +
    '    <p style="margin:10px 0 0 0;font-size:16px;line-height:1.55;color:#5C4630;">\n' +
    '      Welcome to <b>Mobile iC Checker</b> — identify any mobile IC in seconds by code or\n' +
    '      photo scan, with RAM, storage and package details, bills and history in one app.\n' +
    '    </p>\n' +
    '    <div style="padding-top:11px;">\n' +
    '      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;">\n' +
    '        <tr>\n' +
    '          <td width="33%" align="center" valign="top" style="padding:0 2px;">\n' +
    '            <img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/feature-search.png" width="34" height="34" alt="Code Search" style="display:block;margin:0 auto;border:0;">\n' +
    '            <div style="font-size:12.5px;font-weight:700;color:#4A2C14;padding-top:5px;white-space:nowrap;">Code Search</div>\n' +
    '          </td>\n' +
    '          <td width="34%" align="center" valign="top" style="padding:0 2px;">\n' +
    '            <img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/feature-scan.png" width="34" height="34" alt="Photo Scan" style="display:block;margin:0 auto;border:0;">\n' +
    '            <div style="font-size:12.5px;font-weight:700;color:#4A2C14;padding-top:5px;white-space:nowrap;">Photo Scan</div>\n' +
    '          </td>\n' +
    '          <td width="33%" align="center" valign="top" style="padding:0 2px;">\n' +
    '            <img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/feature-bills.png" width="34" height="34" alt="Customer Bills" style="display:block;margin:0 auto;border:0;">\n' +
    '            <div style="font-size:11.5px;font-weight:700;color:#4A2C14;padding-top:5px;white-space:nowrap;letter-spacing:-.2px;">Customer Bills</div>\n' +
    '          </td>\n' +
    '        </tr>\n' +
    '      </table>\n' +
    '    </div>\n' +
    '    <p style="margin:10px 0 0 0;font-size:14px;line-height:1.5;color:#5C4630;">\n' +
    '      Use the code below to verify your email and finish setting up your account:\n' +
    '    </p>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Code kicker -->\n' +
    '  <tr><td align="center" style="padding:13px 34px 0 34px;">\n' +
    '    <span style="display:inline-block;vertical-align:middle;font-size:14px;color:#C99612;">✔</span>\n' +
    '    <span style="display:inline-block;vertical-align:middle;font-size:12px;font-weight:700;letter-spacing:3px;color:#A07E2C;padding-left:6px;">VERIFICATION CODE</span>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Code box — Foil Royal double frame -->\n' +
    '  <tr><td style="padding:8px 34px 0 34px;">\n' +
    '    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">\n' +
    '      <tr><td style="background-color:#FDF7E7;background:linear-gradient(180deg,#FFFDF4,#FBEFC4);border:2px solid #C99612;border-radius:16px;padding:6px;">\n' +
    '        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">\n' +
    '          <tr><td align="center" style="border:1px solid #E0B93E;border-radius:11px;padding:14px 10px 16px 10px;">\n' +
    '            <div style="font-size:42px;font-weight:800;letter-spacing:12px;color:#4A2C14;line-height:1;-webkit-user-select:text;user-select:text;">' +
    code +
    '</div>\n' +
    '          </td></tr>\n' +
    '        </table>\n' +
    '      </td></tr>\n' +
    '    </table>\n' +
    '    <div style="text-align:center;font-size:12px;color:#9A7B4F;padding-top:6px;">Long-press the code to copy it, then paste it in the app.</div>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Validity + safety -->\n' +
    '  <tr><td style="padding:12px 34px 0 34px;">\n' +
    '    <p style="margin:0;font-size:14px;line-height:1.5;color:#5C4630;">\n' +
    '      This code is <b>valid for 10 minutes</b> — do not share it; our team will never ask for it.\n' +
    '    </p>\n' +
    '    <p style="margin:4px 0 0 0;font-size:13.5px;line-height:1.5;color:#7A6248;">\n' +
    '      Didn\'t request this code? Ignore this email.\n' +
    '    </p>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Diamond divider -->\n' +
    '  <tr><td style="padding:12px 34px 0 34px;">\n' +
    '    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>\n' +
    '      <td style="border-top:1px solid #F0E2B6;line-height:1px;font-size:1px;">&nbsp;</td>\n' +
    '      <td width="24" align="center"><span style="display:inline-block;width:7px;height:7px;background:#C99612;transform:rotate(45deg);"></span></td>\n' +
    '      <td style="border-top:1px solid #F0E2B6;line-height:1px;font-size:1px;">&nbsp;</td>\n' +
    '    </tr></table>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Social -->\n' +
    '  <tr><td align="center" style="padding:10px 34px 2px 34px;">\n' +
    '    <div style="font-size:12px;font-weight:700;letter-spacing:2.5px;color:#A07E2C;">FOLLOW US</div>\n' +
    '    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px;">\n' +
    '      <tr>\n' +
    '        <td align="center" style="padding:0 5px;"><a href="https://whatsapp.com/channel/0029Vb9sGFbC1FuLEB9Wtg1i" target="_blank" title="WhatsApp Channel"><img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/whatsapp.png" width="40" height="40" alt="WhatsApp Channel" style="display:block;border:0;"></a></td>\n' +
    '        <td align="center" style="padding:0 5px;"><a href="https://t.me/Mobileicchecker" target="_blank" title="Telegram"><img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/telegram.png" width="40" height="40" alt="Telegram" style="display:block;border:0;"></a></td>\n' +
    '        <td align="center" style="padding:0 5px;"><a href="https://www.facebook.com/mobileicchecker" target="_blank" title="Facebook"><img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/facebook.png" width="40" height="40" alt="Facebook" style="display:block;border:0;"></a></td>\n' +
    '        <td align="center" style="padding:0 5px;"><a href="https://x.com/MobileiCChecker" target="_blank" title="X (Twitter)"><img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/x.png" width="40" height="40" alt="X (Twitter)" style="display:block;border:0;"></a></td>\n' +
    '        <td align="center" style="padding:0 5px;"><a href="https://www.instagram.com/mobile.ic.checker" target="_blank" title="Instagram"><img src="https://raw.githubusercontent.com/jahirulsk3342/jrk-ic-data/main/otp-email/instagram.png" width="40" height="40" alt="Instagram" style="display:block;border:0;"></a></td>\n' +
    '      </tr>\n' +
    '    </table>\n' +
    '    <div style="font-size:12px;color:#9A7B4F;padding-top:7px;">New IC codes, tips and app updates — first on our channels.</div>\n' +
    '  </td></tr>\n' +
    '\n' +
    '  <!-- Footer -->\n' +
    '  <tr><td style="padding:11px 34px 0 34px;">\n' +
    '    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">\n' +
    '      <tr><td align="center" style="background-color:#FBF3DC;border-radius:13px;padding:11px 16px 12px 16px;">\n' +
    '        <div style="font-size:13px;color:#5C4630;">Need help? Write to us at\n' +
    '          <a href="mailto:jrkmobileservice@gmail.com" style="color:#B8860B;font-weight:700;text-decoration:none;">jrkmobileservice@gmail.com</a>\n' +
    '        </div>\n' +
    '        <div style="font-size:11.5px;color:#9A7B4F;padding-top:6px;">© 2026 Mobile iC Checker by JRK Mobile. All Rights Reserved. &nbsp;·&nbsp; JRK Mobile, India</div>\n' +
    '      </td></tr>\n' +
    '    </table>\n' +
    '  </td></tr>\n' +
    '  <tr><td style="padding:8px 0 4px 0;line-height:1px;font-size:1px;">&nbsp;</td></tr>\n' +
    '\n' +
    '</table>\n' +
    '</td></tr>\n' +
    '</table>\n';
  GmailApp.sendEmail(email, subject, msg, { name: 'JRK Mobile iC Checker', htmlBody: html });
  return out({ ok: true });
}

function verifyOtp(email, code) {
  var props = PropertiesService.getScriptProperties();
  var k = key(email);
  var raw = props.getProperty(k);
  if (!raw) return out({ ok: false, error: 'no_code' });
  var rec = JSON.parse(raw);
  if (Date.now() > rec.exp) { props.deleteProperty(k); return out({ ok: false, error: 'expired' }); }
  if (rec.att >= MAX_ATTEMPTS) { props.deleteProperty(k); return out({ ok: false, error: 'too_many' }); }
  if (hashCode(code) === rec.h) { props.deleteProperty(k); return out({ ok: true }); }
  rec.att = rec.att + 1;
  props.setProperty(k, JSON.stringify(rec));
  return out({ ok: false, error: 'wrong', left: MAX_ATTEMPTS - rec.att });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
