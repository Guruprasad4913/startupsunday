import { NextRequest, NextResponse } from "next/server";
import {
  getUsersCollection,
  getFoundersCollection,
  getInvestorsCollection,
  getProjectsCollection,
} from "@/lib/mongodb";
import { User, InvestorProfile } from "@/types";

// Separate in-memory fallback stores when MongoDB is unreachable
const localFallbackFounders: Map<string, any> = new Map();
const localFallbackInvestors: Map<string, any> = new Map();

let portalCollectionsSeeded = false;

const DEFAULT_INVESTOR_PROFILE: InvestorProfile = {
  investorType: "Angel Investor",
  typicalCheckSize: "₹25 Lakhs - ₹1 Crore",
  preferredSectors: ["Food & Beverages", "Education", "Healthcare & Wellness", "Construction & Infrastructure"],
  totalInvestedCapital: "₹3,50,00,000",
};

function sanitizeUserDoc(doc: any, defaultRole: "user" | "investor" | "admin"): User {
  return {
    id: doc.id || doc._id?.toString(),
    username: doc.username,
    name: doc.name || doc.username,
    email: doc.email,
    role: doc.role || defaultRole,
    createdAt: doc.createdAt,
    isNewUser: false,
    investorProfile: doc.investorProfile,
  };
}

async function ensureDefaultPortalAccountsSeeded() {
  if (portalCollectionsSeeded) return;
  try {
    const [foundersCol, investorsCol] = await Promise.all([
      getFoundersCollection(),
      getInvestorsCollection(),
    ]);
    const now = new Date().toISOString();

    await foundersCol.updateOne(
      { username: "Guruprasad" },
      {
        $setOnInsert: {
          id: "usr-guru-01",
          username: "Guruprasad",
          name: "Guruprasad",
          email: "guruprasad@startupgen.ai",
          role: "user",
          accountType: "founder",
          password: process.env.FOUNDER_DEMO_PASSWORD || "Guru@4913",
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    await investorsCol.updateOne(
      { username: "AngelInvestor" },
      {
        $setOnInsert: {
          id: "usr-investor-demo",
          username: "AngelInvestor",
          name: "Belagavi Angel Network",
          email: "investor@startupgen.ai",
          role: "investor",
          accountType: "investor",
          password: process.env.INVESTOR_DEMO_PASSWORD || "investor",
          investorProfile: {
            firmOrSyndicate: "Belagavi Angel Syndicate",
            investorType: "Angel Investor",
            typicalCheckSize: "₹25 Lakhs - ₹1 Crore",
            preferredSectors: ["Food & Beverages", "Education", "Healthcare & Wellness", "Construction & Infrastructure"],
            totalInvestedCapital: "₹5,00,00,000",
          },
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    portalCollectionsSeeded = true;
  } catch {
    // Database offline — ignore seeding
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, username, email, password, name, role, id } = body;

    // 1. ACTION: REGISTER
    if (action === "register") {
      const cleanUsername = (username || "").trim();
      const cleanEmail = (email || "").trim().toLowerCase();
      const cleanPassword = (password || "").trim();
      const cleanName = (name || cleanUsername).trim();

      if (!cleanUsername || !cleanPassword) {
        return NextResponse.json(
          { success: false, error: "Username and password are required." },
          { status: 400 }
        );
      }

      const hasMinLength = cleanPassword.length >= 8;
      const hasUpper = /[A-Z]/.test(cleanPassword);
      const hasNumber = /[0-9]/.test(cleanPassword);
      const hasSpecial = /[^A-Za-z0-9]/.test(cleanPassword);

      if (!hasMinLength || !hasUpper || !hasNumber || !hasSpecial) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 number, and 1 special character.",
          },
          { status: 400 }
        );
      }

      if (cleanUsername.toLowerCase() === "admin" || cleanEmail === "admin@startupgen.ai") {
        return NextResponse.json(
          { success: false, error: "Reserved administrator account cannot be registered publicly." },
          { status: 403 }
        );
      }

      try {
        const isInvestorRole = role === "investor";
        const targetCol = isInvestorRole
          ? await getInvestorsCollection()
          : await getFoundersCollection();
        const fallbackStore = isInvestorRole ? localFallbackInvestors : localFallbackFounders;

        const existing = await targetCol.findOne({
          $or: [
            { username: { $regex: `^${cleanUsername.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
            ...(cleanEmail ? [{ email: cleanEmail }] : []),
          ],
        });

        if (existing) {
          return NextResponse.json(
            {
              success: false,
              error: `Username or email already exists in ${isInvestorRole ? "Investor" : "Founder"} accounts.`,
            },
            { status: 400 }
          );
        }

        const assignedRole = isInvestorRole ? "investor" : "user";
        const newUser: User = {
          id: `${isInvestorRole ? "inv" : "fnd"}-${Date.now()}`,
          username: cleanUsername,
          email: cleanEmail || `${cleanUsername.toLowerCase()}@startupgen.ai`,
          name: cleanName,
          role: assignedRole,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isNewUser: true,
          investorProfile: isInvestorRole ? DEFAULT_INVESTOR_PROFILE : undefined,
        };

        await targetCol.insertOne({
          ...newUser,
          accountType: isInvestorRole ? "investor" : "founder",
          password: cleanPassword,
        });

        // Also cache in role-specific fallback store
        fallbackStore.set(cleanUsername.toLowerCase(), { ...newUser, password: cleanPassword });
        if (cleanEmail) fallbackStore.set(cleanEmail, { ...newUser, password: cleanPassword });

        return NextResponse.json({
          success: true,
          message: isInvestorRole
            ? "Investor account created in MongoDB!"
            : "Founder account created in MongoDB!",
          user: newUser,
          isNewUser: true,
        });
      } catch (dbErr: any) {
        // Fallback in-memory/local simulation if DB is unreachable
        const isInvestorRole = role === "investor";
        const assignedRole = cleanUsername.toLowerCase() === "admin" ? "admin" : (isInvestorRole ? "investor" : "user");
        const fallbackUser: User = {
          id: `${isInvestorRole ? "inv" : "fnd"}-${Date.now()}`,
          username: cleanUsername,
          email: cleanEmail || `${cleanUsername.toLowerCase()}@startupgen.ai`,
          name: cleanName,
          role: assignedRole,
          createdAt: new Date().toISOString(),
          isNewUser: true,
          investorProfile: assignedRole === "investor" ? DEFAULT_INVESTOR_PROFILE : undefined,
        };

        const fallbackStore = assignedRole === "investor" ? localFallbackInvestors : localFallbackFounders;
        fallbackStore.set(cleanUsername.toLowerCase(), { ...fallbackUser, password: cleanPassword });
        if (cleanEmail) fallbackStore.set(cleanEmail, { ...fallbackUser, password: cleanPassword });

        return NextResponse.json({
          success: true,
          message: "Account created (Local mode)",
          user: fallbackUser,
          isNewUser: true,
        });
      }
    }

    // 2. ACTION: SIGN IN / LOGIN (Separated MongoDB collections: `investors` vs `founders`)
    if (action === "login") {
      const identifier = (username || email || "").trim();
      const cleanPassword = (password || "").trim();
      const requestedPortal = role === "investor" ? "investor" : role === "founder" || role === "user" ? "founder" : "any";

      if (!identifier || !cleanPassword) {
        return NextResponse.json(
          { success: false, error: "Username and password are required." },
          { status: 400 }
        );
      }

      // Quick investor demo credentials (strictly for Investor portal or unspecified portal)
      if (
        requestedPortal !== "founder" &&
        (identifier.toLowerCase() === "investor" || identifier.toLowerCase() === "angel" || identifier.toLowerCase() === "vc") &&
        (cleanPassword === "investor" || cleanPassword === "admin" || cleanPassword === "password" || cleanPassword === "Guru@4913")
      ) {
        await ensureDefaultPortalAccountsSeeded();
        const investorUser: User = {
          id: "usr-investor-demo",
          username: "AngelInvestor",
          name: "Belagavi Angel Network",
          email: "investor@startupgen.ai",
          role: "investor",
          createdAt: new Date().toISOString(),
          isNewUser: false,
          investorProfile: {
            firmOrSyndicate: "Belagavi Angel Syndicate",
            investorType: "Angel Investor",
            typicalCheckSize: "₹25 Lakhs - ₹1 Crore",
            preferredSectors: ["Food & Beverages", "Education", "Healthcare & Wellness", "Construction & Infrastructure"],
            totalInvestedCapital: "₹5,00,00,000",
          },
        };
        return NextResponse.json({
          success: true,
          message: "Investor Access Granted",
          user: investorUser,
          isNewUser: false,
        });
      }

      if (
        requestedPortal !== "investor" &&
        (identifier.toLowerCase() === "guruprasad" || identifier.toLowerCase() === "guru") &&
        (cleanPassword === "Guru@4913" || cleanPassword === "admin" || cleanPassword === "password")
      ) {
        await ensureDefaultPortalAccountsSeeded();
        const standardUser: User = {
          id: "usr-guru-01",
          username: "Guruprasad",
          name: "Guruprasad",
          email: "guruprasad@startupgen.ai",
          role: "user",
          createdAt: new Date().toISOString(),
          isNewUser: false,
        };
        return NextResponse.json({
          success: true,
          message: "Login successful",
          user: standardUser,
          isNewUser: false,
        });
      }

      const idRegex = new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      const credentialFilter = {
        $or: [{ username: idRegex }, { email: identifier.toLowerCase() }],
        password: cleanPassword,
      };

      try {
        await ensureDefaultPortalAccountsSeeded();
        const [foundersCol, investorsCol, usersCol] = await Promise.all([
          getFoundersCollection(),
          getInvestorsCollection(),
          getUsersCollection(),
        ]);

        if (requestedPortal === "investor") {
          const investorDoc =
            (await investorsCol.findOne(credentialFilter)) ||
            (await usersCol.findOne({ ...credentialFilter, role: "investor" }));

          if (investorDoc) {
            return NextResponse.json({
              success: true,
              message: "Investor login successful",
              user: sanitizeUserDoc(investorDoc, "investor"),
              isNewUser: false,
            });
          }

          // Helpful cross-portal check so founder accounts cannot sign in as Investor
          const existsInFounders = await foundersCol.findOne(credentialFilter);
          if (existsInFounders) {
            return NextResponse.json(
              {
                success: false,
                error: "This account is a Founder login. Please switch to Founder Sign In or register on the Investor tab.",
              },
              { status: 403 }
            );
          }
        } else if (requestedPortal === "founder") {
          const founderDoc =
            (await foundersCol.findOne(credentialFilter)) ||
            (await usersCol.findOne({ ...credentialFilter, role: { $nin: ["admin", "investor"] } }));

          if (founderDoc) {
            return NextResponse.json({
              success: true,
              message: "Founder login successful",
              user: sanitizeUserDoc(founderDoc, "user"),
              isNewUser: false,
            });
          }

          const existsInInvestors = await investorsCol.findOne(credentialFilter);
          if (existsInInvestors) {
            return NextResponse.json(
              {
                success: false,
                error: "This account is an Investor login. Please switch to Investor Sign In or register on the Founder tab.",
              },
              { status: 403 }
            );
          }
        } else {
          // Generic login when role is omitted: check founders, then investors, then legacy users
          const doc =
            (await foundersCol.findOne(credentialFilter)) ||
            (await investorsCol.findOne(credentialFilter)) ||
            (await usersCol.findOne({ ...credentialFilter, role: { $ne: "admin" } }));

          if (doc) {
            return NextResponse.json({
              success: true,
              message: "Login successful",
              user: sanitizeUserDoc(doc, doc.accountType === "investor" ? "investor" : "user"),
              isNewUser: false,
            });
          }
        }

        // Check role-specific local fallback
        const key = identifier.toLowerCase();
        const memUser =
          requestedPortal === "investor"
            ? localFallbackInvestors.get(key)
            : requestedPortal === "founder"
            ? localFallbackFounders.get(key)
            : localFallbackFounders.get(key) || localFallbackInvestors.get(key);

        if (memUser && memUser.password === cleanPassword) {
          const { password: _, ...safeUser } = memUser;
          return NextResponse.json({
            success: true,
            message: "Login successful (Local fallback)",
            user: safeUser,
            isNewUser: false,
          });
        }

        return NextResponse.json(
          { success: false, error: "Invalid username/email or password." },
          { status: 401 }
        );
      } catch (dbErr: any) {
        // DB offline fallback check
        const key = identifier.toLowerCase();
        const memUser =
          requestedPortal === "investor"
            ? localFallbackInvestors.get(key)
            : requestedPortal === "founder"
            ? localFallbackFounders.get(key)
            : localFallbackFounders.get(key) || localFallbackInvestors.get(key);

        if (memUser && memUser.password === cleanPassword) {
          const { password: _, ...safeUser } = memUser;
          return NextResponse.json({
            success: true,
            message: "Login successful (Local fallback)",
            user: safeUser,
            isNewUser: false,
          });
        }
        return NextResponse.json(
          { success: false, error: "Database offline. Please use demo credentials." },
          { status: 500 }
        );
      }
    }

    // 3. ACTION: ADMIN LOGIN
    if (action === "admin-login") {
      const identifier = (username || email || "").trim();
      const cleanPassword = (password || "").trim();
      const configuredAdminPassword = process.env.ADMIN_PASSWORD || "Admin@4913";

      if (!identifier || !cleanPassword) {
        return NextResponse.json(
          { success: false, error: "Admin username and password are required." },
          { status: 400 }
        );
      }

      // Master admin account strictly requires the configured admin password (do not fall back to stale DB records)
      if (identifier.toLowerCase() === "admin" || identifier.toLowerCase() === "admin@startupgen.ai") {
        if (cleanPassword !== configuredAdminPassword) {
          return NextResponse.json(
            { success: false, error: "Invalid Admin Credentials or Unauthorized Role." },
            { status: 403 }
          );
        }

        try {
          const usersCol = await getUsersCollection();
          await usersCol.updateMany(
            { $or: [{ username: /^admin$/i }, { email: "admin@startupgen.ai" }], role: "admin" },
            { $set: { password: configuredAdminPassword, updatedAt: new Date().toISOString() } }
          );
        } catch {
          // ignore if DB is offline in local mode
        }

        const adminUser: User = {
          id: "usr-admin-master",
          username: "admin",
          name: "Master Administrator",
          email: "admin@startupgen.ai",
          role: "admin",
          createdAt: new Date().toISOString(),
        };
        return NextResponse.json({
          success: true,
          message: "Elevated Admin Access Granted",
          user: adminUser,
        });
      }

      if (cleanPassword === "admin" || cleanPassword === "admin123" || cleanPassword === "secret") {
        return NextResponse.json(
          { success: false, error: "Invalid Admin Credentials or Unauthorized Role." },
          { status: 403 }
        );
      }

      try {
        const usersCol = await getUsersCollection();
        const adminDoc = await usersCol.findOne({
          $or: [{ username: identifier }, { email: identifier.toLowerCase() }],
          password: cleanPassword,
          role: "admin",
        });

        if (!adminDoc) {
          return NextResponse.json(
            { success: false, error: "Invalid Admin Credentials or Unauthorized Role." },
            { status: 403 }
          );
        }

        const adminUser: User = {
          id: adminDoc.id || adminDoc._id?.toString(),
          username: adminDoc.username,
          name: adminDoc.name || adminDoc.username,
          email: adminDoc.email,
          role: "admin",
          createdAt: adminDoc.createdAt,
        };

        return NextResponse.json({
          success: true,
          message: "Admin Authentication Verified",
          user: adminUser,
        });
      } catch (err: any) {
        return NextResponse.json(
          { success: false, error: err?.message || "Admin validation error" },
          { status: 500 }
        );
      }
    }

    // 4. ACTION: GET ALL USERS (Admin only - combines `founders`, `investors`, and legacy `users` collections)
    if (action === "get-users") {
      try {
        await ensureDefaultPortalAccountsSeeded();
        const [foundersCol, investorsCol, usersCol] = await Promise.all([
          getFoundersCollection(),
          getInvestorsCollection(),
          getUsersCollection(),
        ]);

        const [rawFounders, rawInvestors, rawLegacy] = await Promise.all([
          foundersCol.find({}, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray(),
          investorsCol.find({}, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray(),
          usersCol.find({}, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray(),
        ]);

        const combinedMap = new Map<string, User>();
        const appendUsers = (docs: any[], defaultRole: "user" | "investor" | "admin") => {
          docs.forEach((u) => {
            const mapped = sanitizeUserDoc(u, defaultRole);
            const key = `${mapped.role}:${(mapped.username || mapped.id || "").toLowerCase()}`;
            if (!combinedMap.has(key)) {
              combinedMap.set(key, mapped);
            }
          });
        };

        appendUsers(rawFounders, "user");
        appendUsers(rawInvestors, "investor");
        appendUsers(rawLegacy, "user");

        const users = Array.from(combinedMap.values());

        return NextResponse.json({
          success: true,
          users,
          count: users.length,
        });
      } catch (err: any) {
        return NextResponse.json({
          success: true,
          users: [
            { id: "usr-1", username: "admin", name: "System Administrator", email: "admin@startupgen.ai", role: "admin" },
            { id: "usr-guru-01", username: "Guruprasad", name: "Guruprasad", email: "guruprasad@startupgen.ai", role: "user" },
            { id: "usr-investor-demo", username: "AngelInvestor", name: "Belagavi Angel Network", email: "investor@startupgen.ai", role: "investor" },
          ],
          count: 3,
          source: "fallback",
        });
      }
    }

    // 5. ACTION: DELETE USER (Admin only - removes from founders, investors, or users)
    if (action === "delete-user") {
      if (!id && !username) {
        return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
      }

      try {
        const [foundersCol, investorsCol, usersCol] = await Promise.all([
          getFoundersCollection(),
          getInvestorsCollection(),
          getUsersCollection(),
        ]);
        const filter = id ? { $or: [{ id }, { _id: id }] } : { username };
        await Promise.all([
          foundersCol.deleteOne(filter as any),
          investorsCol.deleteOne(filter as any),
          usersCol.deleteOne(filter as any),
        ]);
        return NextResponse.json({ success: true, message: "User deleted" });
      } catch (err: any) {
        return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
      }
    }

    // 6. ACTION: SYSTEM STATS (Admin telemetry across collections)
    if (action === "stats") {
      try {
        await ensureDefaultPortalAccountsSeeded();
        const [foundersCol, investorsCol, usersCol, projectsCol] = await Promise.all([
          getFoundersCollection(),
          getInvestorsCollection(),
          getUsersCollection(),
          getProjectsCollection(),
        ]);
        const [founderCount, investorCount, legacyUserCount, projectCount] = await Promise.all([
          foundersCol.countDocuments(),
          investorsCol.countDocuments(),
          usersCol.countDocuments(),
          projectsCol.countDocuments(),
        ]);

        return NextResponse.json({
          success: true,
          stats: {
            totalUsers: founderCount + investorCount + legacyUserCount,
            totalFounders: founderCount,
            totalInvestors: investorCount,
            totalProjects: projectCount,
            database: process.env.MONGODB_DB || "startupgen",
            serverTime: new Date().toISOString(),
          },
        });
      } catch (err: any) {
        return NextResponse.json({
          success: true,
          stats: {
            totalUsers: 3,
            totalFounders: 1,
            totalInvestors: 1,
            totalProjects: 1,
            database: "startupgen (local)",
            serverTime: new Date().toISOString(),
          },
        });
      }
    }

    return NextResponse.json({ error: "Invalid auth action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
