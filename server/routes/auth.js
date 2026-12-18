const pool = require("../db");
const { requireAuth } = require("../middleware/auth");
const { answerRequest } = require("../utils/response");

const { Router } = require("express");
const router = Router();

const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

router.get("/me", requireAuth, (req, res) => {
    return answerRequest(res, 200, req.user);
});

router.post("/register", async (req, res) => {
    let username = req.body?.username ?? "";
    let password = req.body?.password ?? "";

    if (!username || username === "")     return answerRequest(res, 400, "Username missing");
    if (typeof username !== "string")     return answerRequest(res, 400, "Username invalid");
    if (!/^[A-Za-z0-9]*$/.test(username)) return answerRequest(res, 400, "Username includes invalid characters");
    if (username.length < 3)              return answerRequest(res, 400, "Username too short");
    if (username.length > 20)             return answerRequest(res, 400, "Username too long");

    if (!password)                        return answerRequest(res, 400, "Password missing");
    if (typeof password !== "string")     return answerRequest(res, 400, "Password invalid");
    if (password.length < 8)              return answerRequest(res, 400, "Password too short");
    if (password.length > 72)             return answerRequest(res, 400, "Password too long");

    try {
        password = await bcrypt.hash(password, 10);

        const [dres] = await pool.query("INSERT INTO users (username, password_hash) VALUES (?, ?)", [username, password]);

        const token = jwt.sign({id:dres.insertId, username:username, role:"user"}, process.env.JWT_SECRET, {expiresIn: "7d"});

        return answerRequest(res, 201, {token, user:{id:dres.insertId, username:username, role:"user"}});
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") return answerRequest(res, 409, "This username is unavailable");

        console.error(error);
        return answerRequest(res);
    };
});

router.post("/login", async (req, res) => {
    let username = req.body?.username ?? "";
    let password = req.body?.password ?? "";

    if (!username || username === "") return answerRequest(res, 400, "Username missing");
    if (typeof username !== "string") return answerRequest(res, 400, "Username invalid");

    if (!password)                    return answerRequest(res, 400, "Password missing");
    if (typeof password !== "string") return answerRequest(res, 400, "Password invalid");

    try {
        const [dres] = await pool.query("SELECT id, username, password_hash, role FROM users WHERE username = ?", [username]);
        if (dres.length === 0) return answerRequest(res, 401, "Invalid credentials");

        const passCheck = await bcrypt.compare(password, dres[0].password_hash);
        if (!passCheck) return answerRequest(res, 401, "Invalid credentials");

        const user = dres[0];

        const token = jwt.sign({id:user.id, username:user.username, role:user.role}, process.env.JWT_SECRET, {expiresIn: "7d"});

        return answerRequest(res, 200, {token, user:{id:user.id, username:user.username, role:user.role}});
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

module.exports = router;