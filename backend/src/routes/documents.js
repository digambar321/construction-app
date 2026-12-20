import {Router} from "express";import {auth} from "../middleware.js";import {Document} from "../models_s2.js";
const r=Router();r.use(auth);
r.get("/",async(req,res)=>{const q={companyId:req.user.companyId};if(req.query.projectId)q.projectId=req.query.projectId;res.json(await Document.find(q).populate("uploadedBy","name").sort({createdAt:-1}))});
r.post("/",async(req,res)=>res.status(201).json(await Document.create({...req.body,companyId:req.user.companyId,uploadedBy:req.user._id})));
r.delete("/:id",async(req,res)=>{await Document.deleteOne({_id:req.params.id,companyId:req.user.companyId});res.json({ok:true})});
export default r;
