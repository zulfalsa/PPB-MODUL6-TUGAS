import { supabase } from "../config/supabaseClient.js";

export const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Authorization token required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) throw new Error("Invalid token");
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Request is not authorized" });
  }
};