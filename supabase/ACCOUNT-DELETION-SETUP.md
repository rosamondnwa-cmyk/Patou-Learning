# Account deletion setup

The learner dashboard includes a permanent account-deletion control. Deploy its Supabase Edge Function before making the control available to learners.

1. Install and sign in to the Supabase CLI.
2. From the repository root, set the service-role secret securely (never put it in website JavaScript or commit it):
   `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY`
3. Deploy the function:
   `supabase functions deploy delete-account --no-verify-jwt`
4. The function independently validates the signed-in user's access token before deleting that user's own account. The service-role key stays on the server.

Supabase provides `SUPABASE_URL` and `SUPABASE_ANON_KEY` to deployed Edge Functions. Do not share or commit the service-role key.
