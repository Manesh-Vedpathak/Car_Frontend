import React from "react";import {Link} from "react-router-dom";import {CarFront} from "lucide-react";
export default function NotFound(){return <div className="not-found"><CarFront size={38}/><div className="eyebrow">404 · WRONG TURN</div><h1>This road ends here.</h1><p>The page you're looking for doesn't exist.</p><Link to="/" className="btn btn-gold">Return home</Link></div>}
