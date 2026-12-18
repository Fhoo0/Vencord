import definePlugin from "@utils/types";
import { UserProfileStore, UserStore } from "@webpack/common";

export default definePlugin({
    name: "VoiceBanner",
    description: "(By Akaabr) Discord: 65v1",
    authors: [{ name: "Akaabr", id: 0n }],
    patches: [
        {
            find: '"data-selenium-video-tile":',
            replacement: {
                match: /(?<=function\((\i)\)\{)(?=let.{20,40},style:)/,
                replace: "$1.style={...$1.style,...$self.getVoiceBackgroundStyles($1)};"
            }
        },
        {
            find: ".VIDEO_TILE_BACKGROUND,primaryColor:",
            replacement: {
                match: /backgroundColor:.{0,25},\{style:(?=\i\?)/,
                replace: "$&$self.userHasBackground(arguments[0]?.userId)?null:"
            }
        }
    ],
    getBanner(userId?: string) {
        if (!userId) return null;
        const profile = UserProfileStore.getUserProfile(userId);
        const hash = profile?.banner ?? (UserStore.getUser(userId) as { banner?: string } | undefined)?.banner;
        if (typeof hash !== "string" || !/^(a_)?[a-f0-9]+$/i.test(hash)) return null;
        return `https://cdn.discordapp.com/banners/${userId}/${hash}.${hash.startsWith("a_") ? "gif" : "png"}?size=512`;
    },
    userHasBackground(userId?: string) {
        return Boolean(this.getBanner(userId));
    },
    getVoiceBackgroundStyles({ className, participantUserId }: { className?: string; participantUserId?: string; }) {
        const url = this.getBanner(participantUserId);
        if (!className?.includes("tile") || !url) return undefined;
        return { backgroundImage: `url(${url})`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" };
    }
});
