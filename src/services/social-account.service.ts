import { decrypt, encrypt } from "../common/crypto.util";
import { AppError } from "../common/errors";
import { mapToObject, serializeSocialAccount } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import { socialAccountRepository } from "../repositories/social-account.repository";
import type {
  CreateSocialAccountInput,
  DecryptedSocialAccount,
} from "../types/social-account";

const buildEncryptedAccountPayload = (input: CreateSocialAccountInput) => ({
  businessId: input.businessId,
  provider: input.provider,
  providerAccountId: input.providerAccountId.trim(),
  accessToken: encrypt(input.accessToken),
  refreshToken: encrypt(input.refreshToken),
  tokenExpiresAt: input.tokenExpiresAt ?? null,
  schemaVersion: input.schemaVersion ?? 1,
  metadata: input.metadata ?? {},
  deletedAt: input.deletedAt ?? null,
});

const mapDecryptedAccount = (account: {
  id?: string;
  _id?: { toString(): string } | string;
  businessId: { toString(): string } | string;
  provider: "facebook" | "linkedin" | "twitter";
  providerAccountId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}): DecryptedSocialAccount => ({
  id:
    account.id ??
    (typeof account._id === "string"
      ? account._id
      : account._id?.toString() ?? ""),
  businessId:
    typeof account.businessId === "string"
      ? account.businessId
      : account.businessId.toString(),
  provider: account.provider,
  providerAccountId: account.providerAccountId,
  accessToken: decrypt(account.accessToken),
  refreshToken: decrypt(account.refreshToken),
  tokenExpiresAt: account.tokenExpiresAt ?? null,
  schemaVersion: account.schemaVersion,
  metadata: mapToObject(account.metadata),
  createdAt: account.createdAt,
  updatedAt: account.updatedAt,
});

const assertBusinessExists = async (businessId: string) => {
  const business = await businessRepository.findById(businessId);

  if (!business) {
    throw AppError.notFound("Business not found");
  }

  return business;
};

export const socialAccountService = {
  listByBusinessId: async (businessId: string) => {
    await assertBusinessExists(businessId);
    const accounts = await socialAccountRepository.findByBusinessId(businessId);

    return {
      items: accounts.map(serializeSocialAccount),
      count: accounts.length,
    };
  },

  create: async (input: CreateSocialAccountInput) => {
    await assertBusinessExists(input.businessId.toString());

    const existingAccount =
      await socialAccountRepository.findByBusinessIdAndProviderAccountId(
        input.businessId,
        input.provider,
        input.providerAccountId.trim(),
      );

    if (existingAccount) {
      throw AppError.conflict(
        "A social account for this providerAccountId already exists in the business",
      );
    }

    const account = await socialAccountRepository.create(
      buildEncryptedAccountPayload(input),
    );

    return serializeSocialAccount(account);
  },

  getDecryptedById: async (accountId: string) => {
    const account = await socialAccountRepository.findById(accountId);

    if (!account) {
      throw AppError.notFound("Social account not found");
    }

    return mapDecryptedAccount(account);
  },

  getByIdAndBusinessId: async (businessId: string, accountId: string) => {
    const account = await socialAccountRepository.findByIdAndBusinessId(
      accountId,
      businessId,
    );

    if (!account) {
      throw AppError.notFound("Social account not found");
    }

    return serializeSocialAccount(account);
  },

  updateTokens: async (
    businessId: string,
    accountId: string,
    input: Pick<
      CreateSocialAccountInput,
      "accessToken" | "refreshToken" | "tokenExpiresAt" | "metadata"
    >,
  ) => {
    const existingAccount = await socialAccountRepository.findByIdAndBusinessId(
      accountId,
      businessId,
    );

    if (!existingAccount) {
      throw AppError.notFound("Social account not found");
    }

    const updatedAccount = await socialAccountRepository.updateById(accountId, {
      accessToken: encrypt(input.accessToken),
      refreshToken: encrypt(input.refreshToken),
      tokenExpiresAt: input.tokenExpiresAt ?? null,
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedAccount) {
      throw AppError.notFound("Social account not found");
    }

    return serializeSocialAccount(updatedAccount);
  },
};
