import { pool } from './pool.js';
import { verifyUrlBatch } from '../modules/harvester/urlVerifier.js';
import {
  HarvestedResource,
  harvestArxivCategory,
  harvestGutendexTopic,
  harvestOpenLibrarySubject,
  harvestOpenMLDatasets,
  harvestGitHubRepo,
  verifyYouTubeVideo,
} from '../modules/harvester/harvesters.js';

const VERIFIED_YOUTUBE_CANDIDATES: Array<{ id: string; dept: HarvestedResource['departmentCode'] }> = [
  // STA
  { id: 'qBigTkBLU6g', dept: 'STA' },
  { id: '7pT2yZ_tDhs', dept: 'STA' },
  { id: 'nk2CQITm_eo', dept: 'STA' },
  { id: 'f_J8QU1m0Ng', dept: 'STA' },
  { id: 'NF5_bhV6C8M', dept: 'STA' },
  { id: 'NINvy5iT-2A', dept: 'STA' },
  { id: 'HZGCoVF3YvM', dept: 'STA' },
  { id: 'T0xRqau86n8', dept: 'STA' },
  { id: 'I_dhPETvll8', dept: 'STA' },
  { id: 'd_qvLDhkg00', dept: 'STA' },
  // CS
  { id: 'rfscVS0vtbw', dept: 'CS' },
  { id: '8hly31xKli0', dept: 'CS' },
  { id: 'HXV3zeRR3h4', dept: 'CS' },
  { id: '2eEbSwc9WbA', dept: 'CS' },
  { id: 'vEROU2XtPR8', dept: 'CS' },
  { id: '8aGhZQkoFbQ', dept: 'CS' },
  { id: 'PkZNo7MFNFg', dept: 'CS' },
  { id: 'zOjov-2OZ0E', dept: 'CS' },
  { id: 'W6NZfCO5SIk', dept: 'CS' },
  // AI
  { id: 'aircAruvnKk', dept: 'AI' },
  { id: 'IHZwWFHWa-w', dept: 'AI' },
  { id: 'wjZofJX0v4M', dept: 'AI' },
  { id: 'kCc8FmEb1nY', dept: 'AI' },
  { id: 'zjkBMFhNj_g', dept: 'AI' },
  { id: 'vmEHCJofslg', dept: 'AI' },
  { id: '7xTGNNLPyMI', dept: 'AI' },
  { id: 'PaCmpygFfXo', dept: 'AI' },
  { id: 'i_LwzRVP7bg', dept: 'AI' },
  { id: 'GIsg-ZUy0MY', dept: 'AI' },
  // NCC
  { id: 'IPvYxKW3WTo', dept: 'NCC' },
  { id: 'qiQR5rTSshw', dept: 'NCC' },
  { id: 'IPvYjXCsTg8', dept: 'NCC' },
  { id: 'HEEnLZV2wGI', dept: 'NCC' },
  { id: 's_NIt847qu8', dept: 'NCC' },
  { id: 'S7MNX_PBcqk', dept: 'NCC' },
  { id: 'W1eF4RkWgLw', dept: 'NCC' },
  { id: 'jhXCTbFnK8o', dept: 'NCC' },
  // ACC
  { id: 'yYX4bvQSqbo', dept: 'ACC' },
  { id: 'pNyhfX8YjWk', dept: 'ACC' },
  { id: 'mXw9ruZaxzQ', dept: 'ACC' },
  { id: 'cQP8WApzIQQ', dept: 'ACC' },
  { id: '7ENFeb-J75k', dept: 'ACC' },
  { id: 'qcBIvnQt0Bw', dept: 'ACC' },
  { id: 'SOTamWNgDKc', dept: 'ACC' },
  // BA
  { id: 'bMknfKXIFA8', dept: 'BA' },
  { id: 'Oe421EPjeBE', dept: 'BA' },
  { id: 'BwuLxPH8IDs', dept: 'BA' },
  { id: '-mN3VyJuCjM', dept: 'BA' },
  { id: 'jGwO_UgTS7I', dept: 'BA' },
  { id: 'rzFX5NWojp0', dept: 'BA' },
  { id: 'Z_Zc_k2NqfA', dept: 'BA' },
];

const ARXIV_TARGETS: Array<{ cat: string; dept: HarvestedResource['departmentCode']; batches: number }> = [
  { cat: 'stat.AP', dept: 'STA', batches: 3 },
  { cat: 'stat.ME', dept: 'STA', batches: 3 },
  { cat: 'math.ST', dept: 'STA', batches: 3 },
  { cat: 'cs.DS', dept: 'CS', batches: 3 },
  { cat: 'cs.DB', dept: 'CS', batches: 3 },
  { cat: 'cs.SE', dept: 'CS', batches: 3 },
  { cat: 'cs.AI', dept: 'AI', batches: 3 },
  { cat: 'cs.LG', dept: 'AI', batches: 3 },
  { cat: 'cs.NI', dept: 'NCC', batches: 3 },
  { cat: 'cs.CR', dept: 'NCC', batches: 3 },
  { cat: 'q-fin.EC', dept: 'ACC', batches: 2 },
  { cat: 'econ.EM', dept: 'BA', batches: 2 },
];

const OPEN_LIBRARY_SUBJECTS: Array<{ subject: string; dept: HarvestedResource['departmentCode']; limit: number }> = [
  { subject: 'statistics', dept: 'STA', limit: 250 },
  { subject: 'probability', dept: 'STA', limit: 200 },
  { subject: 'computer_science', dept: 'CS', limit: 250 },
  { subject: 'algorithms', dept: 'CS', limit: 200 },
  { subject: 'artificial_intelligence', dept: 'AI', limit: 200 },
  { subject: 'computer_networks', dept: 'NCC', limit: 150 },
  { subject: 'accounting', dept: 'ACC', limit: 200 },
  { subject: 'economics', dept: 'BA', limit: 200 },
  { subject: 'management', dept: 'BA', limit: 200 },
];

const GUTENDEX_TOPICS: Array<{ topic: string; dept: HarvestedResource['departmentCode']; pages: number }> = [
  { topic: 'mathematics', dept: 'STA', pages: 3 },
  { topic: 'science', dept: 'CS', pages: 3 },
  { topic: 'economics', dept: 'BA', pages: 2 },
  { topic: 'commerce', dept: 'ACC', pages: 2 },
];

const GITHUB_REPOS: Array<{ owner: string; repo: string; branch: string; dept: HarvestedResource['departmentCode'] }> = [
  { owner: 'jakevdp', repo: 'PythonDataScienceHandbook', branch: 'master', dept: 'STA' },
  { owner: 'AllenDowney', repo: 'ThinkStats2', branch: 'master', dept: 'STA' },
  { owner: 'ageron', repo: 'handson-ml3', branch: 'main', dept: 'AI' },
  { owner: 'TheAlgorithms', repo: 'Python', branch: 'master', dept: 'CS' },
  { owner: 'microsoft', repo: 'Data-Science-For-Beginners', branch: 'main', dept: 'STA' },
  { owner: 'microsoft', repo: 'ML-For-Beginners', branch: 'main', dept: 'AI' },
  { owner: 'donnemartin', repo: 'system-design-primer', branch: 'master', dept: 'NCC' },
];

async function insertVerifiedBatch(
  client: any,
  items: HarvestedResource[],
  deptCoursesMap: Map<string, number[]>,
  uploaderId: string,
  skipHttpVerify = false
): Promise<{ inserted: number; rejected: number }> {
  if (items.length === 0) return { inserted: 0, rejected: 0 };

  let verifiedMap: Map<string, { ok: boolean; status: number }> | null = null;
  if (!skipHttpVerify) {
    const urls = items.map((i) => i.externalUrl);
    const rawMap = await verifyUrlBatch(urls, 16);
    verifiedMap = new Map();
    for (const [k, v] of rawMap.entries()) {
      verifiedMap.set(k, { ok: v.ok, status: v.status });
    }
  }

  let inserted = 0;
  let rejected = 0;

  const validItems: Array<HarvestedResource & { status: number }> = [];
  for (const item of items) {
    if (skipHttpVerify) {
      validItems.push({ ...item, status: item.httpStatusCode || 200 });
    } else {
      const check = verifiedMap!.get(item.externalUrl);
      if (check && check.ok) {
        validItems.push({ ...item, status: check.status });
      } else {
        rejected++;
      }
    }
  }

  if (validItems.length === 0) return { inserted: 0, rejected };

  // Bulk insert in chunks of 200
  const CHUNK = 200;
  for (let i = 0; i < validItems.length; i += CHUNK) {
    const slice = validItems.slice(i, i + CHUNK);
    const placeholders: string[] = [];
    const values: any[] = [];
    let pIdx = 1;

    for (let j = 0; j < slice.length; j++) {
      const it = slice[j];
      const courses = deptCoursesMap.get(it.departmentCode) || deptCoursesMap.get('CS') || [];
      if (courses.length === 0) continue;
      const courseId = courses[(i + j) % courses.length];

      placeholders.push(
        `($${pIdx}, $${pIdx + 1}, $${pIdx + 2}, $${pIdx + 3}, $${pIdx + 4}, $${pIdx + 5}, $${pIdx + 6}, $${pIdx + 7}, $${pIdx + 8}, true, $${pIdx + 9}, $${pIdx + 10}, NOW(), $${pIdx + 11})`
      );
      values.push(
        courseId,
        it.title,
        it.description,
        it.resourceType,
        'PUBLIC',
        it.externalUrl,
        it.videoId || null,
        it.mimeType,
        uploaderId,
        it.sourceAuthority,
        it.externalId,
        it.status
      );
      pIdx += 12;
    }

    if (placeholders.length > 0) {
      const sql = `
        INSERT INTO learning_resources (
          course_id, title, description, resource_type, visibility,
          external_url, video_id, mime_type, uploaded_by, is_confirmed,
          source_authority, external_id, last_verified_at, http_status_code
        ) VALUES ${placeholders.join(', ')}
        ON CONFLICT (course_id, source_authority, external_id) WHERE external_id IS NOT NULL DO NOTHING
      `;
      const res = await client.query(sql, values);
      inserted += res.rowCount || 0;
    }
  }

  return { inserted, rejected };
}

export async function runRealHarvester(): Promise<void> {
  const client = await pool.connect();
  const startTime = Date.now();
  let totalInserted = 0;
  let totalRejected = 0;

  try {
    console.log('[Real Harvester] Loading course & department mappings...');
    const courseRows = await client.query(`
      SELECT c.id, d.code as dept_code
      FROM courses c
      JOIN departments d ON c.department_id = d.id
    `);
    const deptCoursesMap = new Map<string, number[]>();
    for (const r of courseRows.rows) {
      const arr = deptCoursesMap.get(r.dept_code) || [];
      arr.push(r.id);
      deptCoursesMap.set(r.dept_code, arr);
    }

    const uploaderRes = await client.query(
      "SELECT id FROM users WHERE role IN ('LIBRARIAN', 'REGISTRAR') ORDER BY created_at ASC LIMIT 1"
    );
    const uploaderId = uploaderRes.rows[0]?.id;
    if (!uploaderId) throw new Error('No system uploader found');

    // 1. Verify & Insert YouTube Videos via oEmbed
    console.log(`\n[1/5] Verifying ${VERIFIED_YOUTUBE_CANDIDATES.length} YouTube videos via official oEmbed API...`);
    const verifiedVideos: HarvestedResource[] = [];
    for (let i = 0; i < VERIFIED_YOUTUBE_CANDIDATES.length; i += 8) {
      const batch = VERIFIED_YOUTUBE_CANDIDATES.slice(i, i + 8);
      const res = await Promise.all(batch.map((v) => verifyYouTubeVideo(v.id, v.dept)));
      for (const item of res) {
        if (item) verifiedVideos.push(item);
        else totalRejected++;
      }
    }
    const ytRes = await insertVerifiedBatch(client, verifiedVideos, deptCoursesMap, uploaderId, true);
    totalInserted += ytRes.inserted;
    console.log(`   -> YouTube: ${ytRes.inserted} verified & inserted, ${totalRejected} rejected.`);

    // 2. Harvest & Verify GitHub Notebooks, Code, Datasets
    console.log(`\n[2/5] Harvesting real GitHub repositories (Notebooks, Code, CSVs)...`);
    for (const repo of GITHUB_REPOS) {
      try {
        const items = await harvestGitHubRepo(repo.owner, repo.repo, repo.branch, repo.dept);
        // Cap per repo at 350 to keep diverse and verify quickly
        const subset = items.slice(0, 350);
        const res = await insertVerifiedBatch(client, subset, deptCoursesMap, uploaderId, false);
        totalInserted += res.inserted;
        totalRejected += res.rejected;
        console.log(`   -> ${repo.owner}/${repo.repo}: +${res.inserted} verified (${res.rejected} failed HTTP check)`);
      } catch (err: any) {
        console.warn(`   -> GitHub error on ${repo.repo}:`, err.message);
      }
    }

    // 3. Harvest & Verify OpenML Datasets
    console.log(`\n[3/5] Harvesting real OpenML datasets...`);
    try {
      const openmlItems = await harvestOpenMLDatasets(400);
      const res = await insertVerifiedBatch(client, openmlItems, deptCoursesMap, uploaderId, false);
      totalInserted += res.inserted;
      totalRejected += res.rejected;
      console.log(`   -> OpenML: +${res.inserted} verified datasets (${res.rejected} failed HTTP check)`);
    } catch (err: any) {
      console.warn(`   -> OpenML error:`, err.message);
    }

    // 4. Harvest & Verify Project Gutenberg Books (Gutendex)
    console.log(`\n[4/5] Harvesting real Project Gutenberg textbooks...`);
    for (const gt of GUTENDEX_TOPICS) {
      for (let p = 1; p <= gt.pages; p++) {
        try {
          const items = await harvestGutendexTopic(gt.topic, gt.dept, p);
          const res = await insertVerifiedBatch(client, items, deptCoursesMap, uploaderId, false);
          totalInserted += res.inserted;
          totalRejected += res.rejected;
          console.log(`   -> Gutenberg (${gt.topic} p${p}): +${res.inserted} verified (${res.rejected} failed)`);
        } catch (err: any) {
          console.warn(`   -> Gutenberg error:`, err.message);
        }
      }
    }

    // 5. Harvest & Verify Open Library Holdings
    console.log(`\n[5/5] Harvesting real Open Library open textbooks...`);
    for (const ol of OPEN_LIBRARY_SUBJECTS) {
      try {
        const items = await harvestOpenLibrarySubject(ol.subject, ol.dept, ol.limit, 0);
        const res = await insertVerifiedBatch(client, items, deptCoursesMap, uploaderId, false);
        totalInserted += res.inserted;
        totalRejected += res.rejected;
        console.log(`   -> Open Library (${ol.subject}): +${res.inserted} verified (${res.rejected} failed)`);
      } catch (err: any) {
        console.warn(`   -> Open Library error:`, err.message);
      }
    }

    // 6. Harvest & Verify arXiv Papers
    console.log(`\n[6/6] Harvesting & HTTP-verifying real arXiv preprints...`);
    for (const target of ARXIV_TARGETS) {
      for (let b = 0; b < target.batches; b++) {
        try {
          const items = await harvestArxivCategory(target.cat, target.dept, b * 100, 100);
          const res = await insertVerifiedBatch(client, items, deptCoursesMap, uploaderId, false);
          totalInserted += res.inserted;
          totalRejected += res.rejected;
          console.log(`   -> arXiv (${target.cat} batch ${b + 1}): +${res.inserted} verified (${res.rejected} failed)`);
          // Respect arXiv rate-limit guidelines (3s between calls)
          await new Promise((r) => setTimeout(r, 3000));
        } catch (err: any) {
          console.warn(`   -> arXiv error (${target.cat}):`, err.message);
        }
      }
    }

    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n========================================`);
    console.log(`[Real Harvester] COMPLETE in ${elapsedSec}s`);
    console.log(`  Total Verified & Inserted : ${totalInserted}`);
    console.log(`  Total Dead/Failed Rejected: ${totalRejected}`);
    console.log(`========================================`);
  } finally {
    client.release();
    await pool.end();
  }
}

runRealHarvester().catch((err) => {
  console.error('[Real Harvester] Fatal error:', err);
  process.exit(1);
});
