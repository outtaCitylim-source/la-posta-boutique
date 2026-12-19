const canonicalApi = "https://la-posta-boutique-staging.vercel.app";
const apiUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? "").trim();
const environment = (process.env.EXPO_PUBLIC_ENVIRONMENT ?? "").trim();

if (environment !== "staging") {
  console.error(
    "La Posta: refusing a staging build because EXPO_PUBLIC_ENVIRONMENT must be exactly staging."
  );
  process.exit(1);
}

if (apiUrl !== canonicalApi) {
  console.error(
    `La Posta: refusing a staging build because EXPO_PUBLIC_API_BASE_URL must be exactly ${canonicalApi}.`
  );
  process.exit(1);
}

console.log(`La Posta: staging build guard passed for ${apiUrl}`);
