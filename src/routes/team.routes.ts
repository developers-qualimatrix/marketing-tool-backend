import { Router } from "express";

import { teamController } from "../controllers/team.controller";
import { authorizeBusinessAccess } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  inviteTeamMemberSchema,
  teamRouteParamsSchema,
  updateRoleMappingParamsSchema,
  updateRoleMappingSchema,
} from "../validators/team.validators";

const teamRouter = Router({ mergeParams: true });

teamRouter.get(
  "/",
  validate({ params: teamRouteParamsSchema }),
  authorizeBusinessAccess({ permissions: ["team:view"] }),
  teamController.listTeamMembers,
);

teamRouter.post(
  "/invites",
  validate({ params: teamRouteParamsSchema, body: inviteTeamMemberSchema }),
  authorizeBusinessAccess({ permissions: ["team:invite"] }),
  teamController.inviteTeamMember,
);

teamRouter.patch(
  "/role-mappings/:roleMappingId",
  validate({
    params: updateRoleMappingParamsSchema,
    body: updateRoleMappingSchema,
  }),
  authorizeBusinessAccess({ permissions: ["team:assign_role"] }),
  teamController.updateRoleMapping,
);

export default teamRouter;
