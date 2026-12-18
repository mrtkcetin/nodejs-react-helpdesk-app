import { useEffect, useState } from "react";
import { request } from "../api/client";

export default function Dashboard({user, onLogout}) {

    const [page,       setPage] = useState(Number(new URLSearchParams(window.location.search).get("page")) || 1);

    const [stats,      setStats]      = useState({});
    const [tickets,    setTickets]    = useState([]);
    const [pagination, setPagination] = useState({});

    const [createTitle,       setCreateTitle]       = useState("");
    const [createDescription, setCreateDescription] = useState("");
    const [createPriority,    setCreatePriority]    = useState("");

    const [searchSearch,    setSearchSearch]  = useState("");
    const [searchPriority, setSearchPriority] = useState("");
    const [searchStatus,   setSearchStatus]   = useState("");

    const [detailID, setDetailID] = useState(0);
    const [details,  setDetails]  = useState({});
    const [comments, setComments] = useState([]);

    const [message,  setMessage]  = useState("");

    const [error,       setError]   = useState("");
    const [loading,     setLoading] = useState(false);

    async function getStats() {
        try {
            const res = await request("/api/tickets/stats");

            setStats(res);
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    useEffect(() => {
        getStats();
    }, []);

    async function getTickets() {
        try {
            let query = [];

            if (page)           query.push("page="+page);
            if (searchSearch)   query.push("search="+searchSearch);
            if (searchPriority) query.push("priority="+searchPriority);
            if (searchStatus)   query.push("status="+searchStatus);

            const res = await request("/api/tickets?" + query.join("&"));

            setTickets(res.tickets);
            setPagination(res.pagination);
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    useEffect(() => {
        getTickets();
    }, [page, searchSearch, searchPriority, searchStatus]);


    
    async function getDetails() {
        try {
            const res = await request("/api/tickets/" + detailID);

            setDetails(res);
            await getComments();
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    async function getComments() {
        try {
            const res = await request(`/api/tickets/${detailID}/comments`);

            setComments(res);
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    useEffect(() => {
        if (!detailID) return;
        getDetails();
    }, [detailID]);



    async function handleTicketCreate(event) {
        event.preventDefault();

        setError("");
        setLoading(true);
        
        try {
            await request("/api/tickets", {method:"POST", body:{title:createTitle, description:createDescription, priority:createPriority}});

            setCreateTitle("");
            setCreateDescription("");
            setCreatePriority("");

            setError("Ticket Created");

            await getStats();
            await getTickets();
        } catch (err) {
            if (err.status === 401) onLogout();
            setError(err.message);
        } finally {
            setLoading(false);
        };
    };

    async function handleTicketStatus(id, status) {
        try {
            await request(`/api/tickets/${id}/status`, {method:"PATCH", body:{status:status}});

            await getDetails();
            await getStats();
            await getTickets();
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    async function handleTicketDelete(id) {
        try {
            await request(`/api/tickets/${id}`, {method:"DELETE"});

            await getStats();
            await getTickets();
            
            setDetailID(0);
            setDetails({});
            setComments([]);
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    };

    async function handleMessageCreate() {
        try {
            await request(`/api/tickets/${detailID}/comments`, {method:"POST", body:{message:message}});

            setMessage("");

            await getComments();
        } catch (err) {
            if (err.status === 401) onLogout();
        };
    }

    return (
        <>
            <h5 className="center" style={{marginTop: 40+"px", textAlign:"center"}}> Welcome <u>{user?.username}</u>, click here for <a onClick={() => onLogout()} style={{cursor:"pointer"}}>LOGOUT</a></h5>

            <article>
                <h2>Ticket Stats</h2>
                <div className="grid">
                    <button className="secondary" style={{cursor:"default"}}>Open       <br></br>{stats.open}</button>
                    <button className="secondary" style={{cursor:"default"}}>In Progress<br></br>{stats.in_progress}</button>
                    <button className="secondary" style={{cursor:"default"}}>Closed     <br></br>{stats.closed}</button>
                    <button className="secondary" style={{cursor:"default"}}>Total      <br></br>{stats.total}</button>
                </div>
            </article>

            <article>
                <h2>Ticket Create</h2>
                <form onSubmit={handleTicketCreate}>
                    {error && <small>{error}</small>}
                    <div className="grid">
                        <h6>Title</h6>
                        <h6>Priority</h6>
                    </div>
                    <div className="grid">
                        <input name="title" type="text" placeholder="Title of the ticket" autoComplete="off" value={createTitle} onChange={(event) => setCreateTitle(event.target.value)}></input>
                        <select name="priority" value={createPriority ?? ""} onChange={(event) => setCreatePriority(event.target.value)}>
                            <option disabled value="">Select Priority</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                    <h6>Description</h6>
                    <textarea name="description" type="text" placeholder="Description of the ticket" autoComplete="off" value={createDescription} onChange={(event) => setCreateDescription(event.target.value)}></textarea>
                    <button type="submit" disabled={loading}>Create Ticket</button>
                </form>
            </article>

            <article>
                <h2>Ticket Search</h2>
                <div className="grid">
                    <h6>Search</h6>
                    <h6>Priority</h6>
                    <h6>Status</h6>
                </div>
                <div role="group">
                    <input name="title" type="text" placeholder="Search a ticket" autoComplete="off" value={searchSearch} onChange={(event) => {setSearchSearch(event.target.value);setPage(1);}}></input>
                    <select id="priority" value={searchPriority ?? ""} onChange={(event) => {setSearchPriority(event.target.value);setPage(1);}}>
                        <option value="">All</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                    <select name="status" value={searchStatus ?? ""} onChange={(event) => {setSearchStatus(event.target.value);setPage(1);}}>
                        <option value="">All</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>
                {tickets.length === 0
                    ? <h5>There is no active Ticket(s)</h5>
                    : tickets.map(ticket => 
                        <article key={ticket.id} onClick={() => setDetailID(ticket.id)} style={{cursor:"pointer"}}>
                            <h4>By <u>{ticket.username}</u> At {new Date(ticket.created_at).toLocaleDateString("en-US")}</h4>
                            <div role="group">
                                <button className="outline" style={{width:"100%", color:"#ffffff", border:"1px solid #ffffff", textAlign:"left"}}>{ticket.title}</button>
                                <button style={{minWidth:"200px", backgroundColor:ticket.priority === "low" ? "#009800" : ticket.priority === "high" ? "#ff0000" : "#ffd000", border:"1px solid #ffffff", textTransform:"capitalize"}}>{ticket.priority}</button>
                                <button style={{minWidth:"200px", backgroundColor:ticket.status === "open" ? "#009800" : ticket.status === "closed" ? "#ff0000" : "#ffd000", border:"1px solid #ffffff", textTransform:"capitalize"}}>{ticket.status.replace("_", " ")}</button>
                            </div>
                        </article>
                    )
                }
                <div className="grid">
                    {page > 1
                        ? <button onClick={() => setPage(page-1)}>Prev</button>
                        : <button disabled>Prev</button>
                    }
                    {page < pagination.totalPages
                        ? <button onClick={() => setPage(page+1)}>Next</button>
                        : <button disabled>Next</button>
                    }
                </div>
            </article>

            <article>
                <h2>Ticket Details</h2>
                {!details.id
                ? <h5>Select a ticket from above</h5>
                :   <article>
                        <div className="grid">
                            <button style={{minWidth:"200px", backgroundColor:details.priority === "low" ? "#009800" : details.priority === "high" ? "#ff0000" : "#ffd000", border:"1px solid #ffffff", textTransform:"capitalize"}}>{details.priority}</button>
                            {user?.role !== "admin"
                            ? <button style={{minWidth:"200px", backgroundColor:details.status === "open" ? "#009800" : details.status === "closed" ? "#ff0000" : "#ffd000", border:"1px solid #ffffff", textTransform:"capitalize"}}>{details.status.replace("_", " ")}</button>
                            :   <>
                                <select style={{minHeight:"100%"}} name="status" value={details.status} onChange={(event) => handleTicketStatus(details.id, event.target.value)}>
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="closed">Closed</option>
                                </select>
                                <button style={{minWidth:"200px", backgroundColor:"#ff0000", border:"1px solid #ffffff", textTransform:"capitalize"}} onClick={(event) => handleTicketDelete(details.id)}>Delete</button>
                                </>
                            }
                        </div>
                        <h4>By <u>{details.username}</u> At {new Date(details.created_at).toLocaleDateString("en-US")}</h4>
                        <button className="outline" style={{width:"100%", color:"#ffffff", border:"1px solid #ffffff", textAlign:"left"}}>{details.title}</button>
                        <textarea readOnly name="description" style={{width:"100%", color:"#ffffff", border:"1px solid #ffffff", textAlign:"left"}} value={details.description}></textarea>
                    </article>
                }
            </article>

            <article>
                <h2>Ticket Comments</h2>
                {comments.length === 0
                ? <h5>{detailID > 0 ? "This ticket has no comment(s)" : "Select a ticket from above"}</h5>
                :   <article>
                        {comments.map(comment =>
                            <hgroup key={comment.id} style={{textAlign:comment.user_id !== user?.id ? "left" : "right"}}>
                                <h4>By <u>{comment.username}</u> At {new Date(comment.created_at).toLocaleDateString("en-US") + (comment.role !== "admin" ? "" : " - Admin")}</h4>
                                <h6>{comment.message}</h6>
                            </hgroup>
                        )}
                    </article>
                }
                {details.id && details.status !== "closed"
                ?   <div role="group">
                        <input name="message" type="text" placeholder="Write a text about this topic" autoComplete="off" value={message} onChange={(event) => setMessage(event.target.value)}></input>
                        <button onClick={() => handleMessageCreate(message)}>Send</button>
                    </div>
                : null
                }
            </article>
        </>
    )
};