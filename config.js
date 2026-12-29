
 // AVON CAFE - SUPABASE CONFIGURATION

window.SUPABASE_URL =
    "https://cublrmeebgucdbltkwxa.supabase.co";

window.SUPABASE_ANON_KEY =
    "sb_publishable_kNdhOvAlhPyZ0iUNP7g7EA_EYe4OSEa";

window.supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_ANON_KEY
);

console.log("AVON CAFE SUPABASE CONNECTED");
