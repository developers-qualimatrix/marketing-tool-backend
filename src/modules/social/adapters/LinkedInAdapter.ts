import axios from 'axios';
import { ISocialPost, ISocialAccount } from '../../../types';
import { SocialAdapter, PostResult } from './SocialAdapter';

export class LinkedInAdapter implements SocialAdapter {
    private readonly baseUrl = 'https://api.linkedin.com/v2';

    /**
     * Publishes a post to a LinkedIn Profile or Page.
     * Uses the LinkedIn Marketing Developer Platform API.
     */
    async publish(post: ISocialPost, account: ISocialAccount): Promise<PostResult> {
        try {
            const authorId = account.platformId; // Usually "urn:li:person:..." or "urn:li:organization:..."
            const accessToken = account.accessToken;

            const response = await axios.post(`${this.baseUrl}/ugcPosts`, {
                author: authorId,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: {
                            text: post.content
                        },
                        shareMediaCategory: post.mediaUrls && post.mediaUrls.length > 0 ? 'IMAGE' : 'NONE',
                        media: post.mediaUrls && post.mediaUrls.length > 0 ? [
                            {
                                status: 'READY',
                                description: { text: post.content.substring(0, 50) },
                                media: post.mediaUrls[0],
                                title: { text: 'Lucid Marketing Post' }
                            }
                        ] : []
                    }
                },
                visibility: {
                    'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
                }
            }, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'X-Restli-Protocol-Version': '2.0.0'
                }
            });

            return {
                success: true,
                externalId: response.data.id
            };

        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message;
            console.error(`[LinkedInAdapter] Error publishing post: ${errorMessage}`);
            return {
                success: false,
                error: errorMessage
            };
        }
    }
}
