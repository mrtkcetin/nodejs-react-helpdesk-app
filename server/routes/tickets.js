const pool = require("../db");
const { requireAdmin } = require("../middleware/auth");
const { answerRequest }             = require("../utils/response");

const { Router } = require("express");
const router = Router();
    


const validStatus     = ["open", "in_progress", "closed"];
const validPriorities = ["low", "medium", "high"];

router.get("/", async (req, res) => {
    const search   = req.query.search   ?? "";
    const status   = req.query.status   ?? "";
    const priority = req.query.priority ?? "";

    const conditions = [];
    const values = [];

    if (req.user.role !== "admin") {
        conditions.push("t.user_id = ?");
        values.push(req.user.id);
    };

    if (status && validStatus.includes(status)) {
        conditions.push("t.status = ?");
        values.push(status);
    };

    if (priority && validPriorities.includes(priority)) {
        conditions.push("t.priority = ?");
        values.push(priority);
    };

    if (search) {
        conditions.push("(t.title LIKE ? OR t.description LIKE ?)");
        values.push(`%${search}%`, `%${search}%`);
    };
    
    const where = conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";

    const page   = Math.max(1, parseInt(req.query.page) || 1);
    const limit  = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    try {
        const [[{total}]] = await pool.query(`SELECT COUNT(*) AS total FROM tickets t ${where}`, values);

        const [tickets] = await pool.query(`
            SELECT t.*, u.username
            FROM tickets t
            JOIN users u
            ON t.user_id = u.id ${where} ORDER BY t.created_at DESC LIMIT ? OFFSET ?`, [...values, limit, offset]);

        return answerRequest(res, 200, { tickets, pagination:{total, page, limit, totalPages:Math.ceil(total/limit)}});
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Create Ticket
router.post("/", async (req, res) => {
    let title       = req.body?.title       ?? "";
    let description = req.body?.description ?? "";
    let priority    = req.body?.priority    ?? "medium";

    if (typeof title       !== "string") return answerRequest(res, 400, "Title invalid");
    if (typeof description !== "string") return answerRequest(res, 400, "Description invalid");

    title       = title.trim();
    description = description.trim();

    if (!title || title === "")    return answerRequest(res, 400, "Title missing");
    if (title.length < 3)          return answerRequest(res, 400, "Title too short");
    if (title.length > 150)        return answerRequest(res, 400, "Title too long");

    if (!description)              return answerRequest(res, 400, "Description missing");
    if (description.length < 10)   return answerRequest(res, 400, "Description too short");
    if (description.length > 1000) return answerRequest(res, 400, "Description too long");

    if (!validPriorities.includes(priority)) return answerRequest(res, 400, "Priority missing");

    try {
        const [dres] = await pool.query("INSERT INTO tickets (user_id, title, description, priority) VALUES (?, ?, ?, ?)", [req.user.id, title, description, priority]);
        return answerRequest(res, 201, {"id":dres.insertId});

    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Ticket stats
router.get("/stats", async (req, res) => {

    const values = [];

    if (req.user.role !== "admin") values.push(req.user.id);
    const where = req.user.role !== "admin" ? "WHERE user_id = ?" : "";

    try {
        const [dres] = await pool.query(`SELECT status, COUNT(*) AS count FROM tickets ${where} GROUP BY status`, values);

        const stats = {open:0, in_progress:0, closed:0, total:0};

        for (const row of dres) {
            stats[row.status] = row.count;
            stats.total += row.count;
        };

        return answerRequest(res, 200, stats);
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Ticket by ID
router.get("/:id", async (req, res) => {
    const id = req.params?.id ?? 0;

    if (!id || !/^[1-9][0-9]*$/.test(id)) return answerRequest(res, 400, "Invalid ticket ID");

    try {
        const [dres] = await pool.query("SELECT t.*, u.username FROM tickets t JOIN users u ON t.user_id = u.id WHERE t.id = ?", [id]);

        if (dres.length === 0) return answerRequest(res, 404, "Ticket not found");

        const ticket = dres[0];

        if (req.user.role !== "admin" && req.user.id !== ticket.user_id) return answerRequest(res, 403, "This account not allowed");

        return answerRequest(res, 200, ticket);
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Update status by ticket ID
router.patch("/:id/status", requireAdmin, async (req, res) => {
    const id     = req.params?.id ?? 0;
    const status = req.body?.status ?? "";

    if (!id || !/^[1-9][0-9]*$/.test(id)) return answerRequest(res, 400, "Invalid ticket ID");

    if (!validStatus.includes(status)) return answerRequest(res, 400, "Status missing or invalid");

    try {
        const [dres] = await pool.query("UPDATE tickets SET status = ? WHERE id = ?", [status, id]);

        if (dres.affectedRows === 0) return answerRequest(res, 404, "Ticket not found");

        return answerRequest(res, 200, "Ticket updated successfully to " + status);
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Delete Ticket by ID
router.delete("/:id", async (req, res) => {
    const id = req.params?.id ?? 0;

    if (!id || !/^[1-9][0-9]*$/.test(id)) return answerRequest(res, 400, "Invalid ticket ID");

    try {
        const [dres] = await pool.query("SELECT * FROM tickets WHERE id = ?", [id]);

        if (dres.length === 0) return answerRequest(res, 404, "Ticket not found");

        const ticket = dres[0];

        if (req.user.role !== "admin" && req.user.id !== ticket.user_id) return answerRequest(res, 403, "This account not allowed");

        const [ures] = await pool.query("DELETE FROM tickets WHERE id = ?", [id]);

        if (ures.affectedRows === 0) return answerRequest(res, 404, "Ticket not found");

        return answerRequest(res, 200, "Ticket successfully deleted");
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Comments by ticket ID
router.get("/:id/comments", async (req, res) => {
    const id = req.params?.id ?? 0;

    if (!id || !/^[1-9][0-9]*$/.test(id)) return answerRequest(res, 400, "Invalid ticket ID");

    try {
        const [user] = await pool.query("SELECT user_id FROM tickets WHERE id = ?", [id]);

        if (user.length === 0) return answerRequest(res, 404, "Ticket not found");

        if (req.user.role !== "admin" && req.user.id !== user[0].user_id) return answerRequest(res, 403, "This account not allowed");

        const [dres] = await pool.query("SELECT c.id, c.message, c.created_at, c.user_id, u.username, u.role FROM comments c JOIN users u ON c.user_id = u.id WHERE c.ticket_id = ? ORDER BY c.created_at ASC", [id]);

        return answerRequest(res, 200, dres);
    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

//     Create comment by ticket ID
router.post("/:id/comments", async (req, res) => {
    const id      = req.params?.id    ?? 0;
    let   message = req.body?.message ?? "";

    if (!id || !/^[1-9][0-9]*$/.test(id)) return answerRequest(res, 400, "Invalid ticket ID");
    
    if (typeof message !== "string") return answerRequest(res, 400, "Message invalid");

    message = message.trim();

    if (!message || message === "") return answerRequest(res, 400, "Message missing");
    if (message.length < 3)         return answerRequest(res, 400, "Message too short");
    if (message.length > 1000)      return answerRequest(res, 400, "Message too long");

    try {
        const [dres] = await pool.query("SELECT user_id, status FROM tickets WHERE id = ?", [id]);

        if (dres.length === 0) return answerRequest(res, 404, "Ticket not found");

        const ticket = dres[0];

        if (req.user.role !== "admin" && req.user.id !== ticket.user_id) return answerRequest(res, 403, "This account not allowed");

        if (ticket.status === "closed") return answerRequest(res, 400, "Cannot create comment to closed ticket");

        const [ires] = await pool.query("INSERT INTO comments (ticket_id, user_id, message) VALUES (?, ?, ?)", [id, req.user.id, message]);
        return answerRequest(res, 201, {"id":ires.insertId});

    } catch (error) {
        console.error(error);
        return answerRequest(res);
    };
});

module.exports = router;