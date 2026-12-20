import {Router} from "express";import {auth} from "../middleware.js";import {Project,Client} from "../models.js";import {Task,Agreement,Document} from "../models_s2.js";
const r=Router();r.use(auth);
r.get("/:id/details",async(req,res)=>{const project=await Project.findOne({_id:req.params.id,companyId:req.user.companyId}).populate("clientId");if(!project)return res.status(404).json({message:"Project not found"});const [tasks,agreements,documents]=await Promise.all([Task.find({projectId:project._id}).populate("assignedTo","name"),Agreement.find({projectId:project._id}),Document.find({projectId:project._id})]);res.json({project,tasks,agreements,documents})});
export default r;
