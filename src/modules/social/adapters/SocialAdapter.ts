import { ISocialPost, ISocialAccount } from '../../../types';

export interface PostResult {
    success: boolean;
    externalId?: string;
    error?: string;
}

export interface SocialAdapter {
    /**
     * Publishes a post to the platform.
     * @param post - The post document containing content and media.
     * @param account - The connected account with tokens.
     */
    publish(post: ISocialPost, account: ISocialAccount): Promise<PostResult>;

    /**
     * Optional: Refresh the access token if it's expired.
     * @param account - The current account document.
     */
    refreshToken?(account: ISocialAccount): Promise<string | null>;
}
