import React from "react";
import { LoaderCircle, AlertCircle, CheckCircle2 } from "lucide-react";
export function PageHeading({eyebrow,title,description,action}){return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action&&<div className="heading-action">{action}</div>}</div>}
export function Loading(){return <div className="loading"><LoaderCircle className="spin" size={26}/>Loading your data...</div>}
export function Empty({title="Nothing here yet",text="Your information will appear here."}){return <div className="empty-state"><AlertCircle size={28}/><b>{title}</b><span>{text}</span></div>}
export function Alert({type="error",children}){return children?<div className={`alert ${type}`}>{type==="success"?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}<span>{children}</span></div>:null}
export function money(v){return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(v||0))}
export function Status({value}){return <span className={`status status-${String(value||"pending").toLowerCase()}`}>{String(value||"PENDING").replaceAll("_"," ")}</span>}
