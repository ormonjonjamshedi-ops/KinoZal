# Феҳрист

Барои кор бо рӯйхати корбарон ду терминал кушо.

1. Дар `Node.js/express-project` фармони `node --watch index.js`-ро иҷро кун. Сервер бояд дар порти 5000 кор кунад.
2. Дар `Next.js/my-app` ҳангоми насби аввал `npm ci` ва баъд `npm run dev`-ро иҷро кун.
3. [localhost:5173](http://localhost:5173)-ро кушо.

`app/query-provider.tsx` барои TanStack Query як `QueryClient` месозад. Дар `app/page.tsx` функсияи `useQuery` рӯйхатро мегирад. Ҷустуҷӯ ва мураттабкунӣ дар браузер иҷро мешаванд.

Дар `components/user-dialog.tsx` функсияи `useMutation` илова, таҳрир ва ҳазфро иҷро мекунад. Баъди муваффақият `invalidateQueries` рӯйхатро аз нав мегирад.

Дар `lib/users.ts` Axios ба `/api/users` дархост мефиристад. Next.js онро ба `http://127.0.0.1:5000/users` равона мекунад. Барои суроғаи дигар `API_URL`-ро дар `my-app/.env.local` бе `/users` таъин карда, Next.js-ро аз нав оғоз кун.
