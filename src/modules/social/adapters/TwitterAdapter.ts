import axios from 'axios';
import { ISocialPost, ISocialAccount } from '../../../types';
import { SocialAdapter, PostResult } from './SocialAdapter';

export class TwitterAdapter implements SocialAdapter {
    private readonly baseUrlV2 = 'https://api.twitter.com/2/tweets';

    /**
     * Publishes a post to X (Twitter) using the v2 Tweets API.
     */
    async publish(post: ISocialPost, account: ISocialAccount): Promise<PostResult> {
        try {
            const accessToken = account.accessToken;

            // X (Twitter) v2 API for text posting
            const payload: any = {
                text: post.content
            };

            // If media is present, the app must first upload to media endpoint (v1.1) 
            // and get media_ids. For this template, we assume direct text or external links.
            if (post.mediaUrls && post.mediaUrls.length > 0) {
                // In a real implementation, you would first call v1.1/media/upload.php
                // For now, we append the link to the content.
                payload.text += `\n${post.mediaUrls[0]}`;
            }

            const response = await axios.post(this.baseUrlV2, payload, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            return {
                success: true,
                externalId: response.data.data.id
            };

        } catch (error: any) {
            const errorMessage = error.response?.data?.detail || error.message;
            console.error(`[TwitterAdapter] Error publishing post: ${errorMessage}`);
            return {
                success: false,
                error: errorMessage
            };
        }
    }
}
