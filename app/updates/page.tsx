import { permanentRedirect } from "next/navigation";

// The weekly updates now live in the blog.
export default function Updates() {
  permanentRedirect("/blog");
}
