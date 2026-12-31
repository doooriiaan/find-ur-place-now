const base = process.env.BASE_URL || "http://localhost:3000";
const routes = ["/", "/login", "/register", "/properties", "/properties?tour=true", "/properties?favorites=true", "/admin", "/admin/bookings", "/admin/properties/new", "/tour/alpine-escape-mountain-house", "/api/catalog"];
const failures = [];
for (const route of routes) {
  try {
    const response = await fetch(`${base}${route}`, { redirect: "manual" });
    if (![200, 307, 308].includes(response.status)) failures.push(`${route}: ${response.status}`);
    else console.log(`PASS ${route} ${response.status}`);
  } catch (error) { failures.push(`${route}: ${error instanceof Error ? error.message : error}`); }
}
if (failures.length) { console.error("\nSmoke test failures:\n" + failures.join("\n")); process.exit(1); }
console.log(`\nSmoke tests passed (${routes.length} routes).`);
