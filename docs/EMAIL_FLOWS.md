# Email and User Flows

This document captures the alpha behavior for account email flows.

## Registration

- A new user is created as unverified.
- An email verification token is generated and sent to the user.
- Re-registering an existing email returns a conflict, even when the existing account is still unverified.
- If the verification email is lost, the user can use password reset to request another verification email after setting a new password.

## Email Verification

- Verification links point to `/verify-email/:verificationToken` on `FRONTEND_URL`.
- The frontend exchanges the verification token for a short-lived security token.
- The final verification request requires both tokens.
- Successful verification marks the user as verified and removes email verification tokens.

## Login

- Login requires a valid email/password pair.
- Deleted or inactive users cannot log in.
- Unverified users cannot log in.
- Existing users without a `verified` value must be reviewed before alpha and either verified manually or sent a new verification email.

## Password Reset

- Password reset links point to `/reset-password/:resetToken` on `FRONTEND_URL`.
- Password reset requests return a successful generic response even when the email is unknown or inactive.
- Reset token validation stores reset context in the session.
- Setting a new password requires the reset token, a short-lived security token, and matching session context.
- Successful password reset does not verify the email by itself.
- If the account is still unverified, successful password reset sends a new email verification link.
- Successful password reset removes password reset tokens.

## Configuration

- Email links are generated from `FRONTEND_URL`.
- SMTP settings are documented in `api/.env.example`.
- The old misspelled `FRONTENT_URL` variable is not supported.
